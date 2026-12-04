-- 008: medida provisória como tipo de norma (MP 2.158-35/2001, em vigor pela EC 32/2001).
-- Entrou na base em 03/12/2026, lida do texto atualizado da Câmara.
alter table normas drop constraint if exists normas_tipo_check;
alter table normas add constraint normas_tipo_check check (tipo in (
  'CF', 'EC', 'LC', 'LEI', 'DECRETO_LEI', 'DECRETO', 'MP', 'RESOLUCAO', 'ATO_COMITE_GESTOR',
  'SOLUCAO_CONSULTA', 'INSTRUCAO_NORMATIVA', 'PARECER_NORMATIVO', 'ATO_DECLARATORIO',
  'LEI_ESTADUAL', 'DECRETO_ESTADUAL', 'LEI_MUNICIPAL', 'DECRETO_MUNICIPAL'));
