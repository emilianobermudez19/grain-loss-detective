-- Captación: permitir que el formulario público guarde su solicitud sin
-- necesitar la service role key.
--
-- Antes de esta migración el insert solo era posible con SUPABASE_SERVICE_ROLE_KEY.
-- Si esa variable no estaba configurada, el servidor lanzaba excepción y el
-- lead se perdía por completo (bug de captación, 30-nov-2026).
--
-- Ahora el rol anónimo puede INSERTAR una solicitud, pero no puede leerla,
-- actualizarla ni borrarla. Leer sigue siendo exclusivo de admin.

-- 1. El formulario público puede insertar.
GRANT INSERT ON public.diagnosticos TO anon;
GRANT INSERT ON public.diagnosticos TO authenticated;

DROP POLICY IF EXISTS "formulario publico inserta" ON public.diagnosticos;
CREATE POLICY "formulario publico inserta"
  ON public.diagnosticos
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- 2. Rate limit sin exponer SELECT al rol anónimo.
--    SECURITY DEFINER: cuenta filas sin dar permiso de lectura a nadie.
CREATE OR REPLACE FUNCTION public.contar_solicitudes_recientes(_correo text, _horas int DEFAULT 24)
RETURNS int
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT count(*)::int
  FROM public.diagnosticos
  WHERE lower(correo) = lower(_correo)
    AND fecha >= now() - (_horas || ' hours')::interval
$$;

REVOKE ALL ON FUNCTION public.contar_solicitudes_recientes(text, int) FROM public;
GRANT EXECUTE ON FUNCTION public.contar_solicitudes_recientes(text, int) TO anon, authenticated, service_role;

-- 3. Guardar el prediagnóstico generado necesita UPDATE sobre la propia fila.
--    En lugar de abrir UPDATE al rol anónimo, se hace con una función acotada
--    que solo puede escribir esa columna y solo si aún está vacía.
CREATE OR REPLACE FUNCTION public.guardar_prediagnostico(_id uuid, _texto text)
RETURNS boolean
LANGUAGE sql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $$
  WITH upd AS (
    UPDATE public.diagnosticos
    SET prediagnostico_texto = _texto
    WHERE id = _id
      AND (prediagnostico_texto IS NULL OR prediagnostico_texto = '')
    RETURNING 1
  )
  SELECT EXISTS (SELECT 1 FROM upd)
$$;

REVOKE ALL ON FUNCTION public.guardar_prediagnostico(uuid, text) FROM public;
GRANT EXECUTE ON FUNCTION public.guardar_prediagnostico(uuid, text) TO anon, authenticated, service_role;

-- 4. Marca para poder distinguir y borrar registros de prueba.
ALTER TABLE public.diagnosticos
  ADD COLUMN IF NOT EXISTS es_prueba boolean NOT NULL DEFAULT false;
