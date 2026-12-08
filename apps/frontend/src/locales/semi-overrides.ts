import type { Locale } from '@douyinfe/semi-ui/lib/es/locale/interface';
import type { Language } from '../common/language';

type CustomSemiLanguage = Extract<
  Language,
  'pt-PT' | 'da' | 'nn' | 'sr' | 'hu'
>;
type SemiOverrides = Pick<
  Locale,
  'code' | 'Form' | 'Modal' | 'Pagination' | 'Select' | 'Table'
>;

// Semi 2.63 has no language pack for these component labels.
export const semiOverrides = {
  'pt-PT': {
    code: 'pt-PT',
    Form: { optional: '(opcional)' },
    Modal: { confirm: 'Confirmar', cancel: 'Cancelar' },
    Pagination: {
      pageSize: 'Itens por página: ${pageSize}',
      total: 'Total de páginas: ${total}',
      jumpTo: 'Ir para',
      page: ' página',
    },
    Select: { emptyText: 'Sem resultados', createText: 'Criar' },
    Table: {
      emptyText: 'Sem resultados',
      pageText: 'A mostrar ${currentStart} a ${currentEnd} de ${total}',
    },
  },
  da: {
    code: 'da',
    Form: { optional: '(valgfrit)' },
    Modal: { confirm: 'Bekræft', cancel: 'Annuller' },
    Pagination: {
      pageSize: 'Elementer pr. side: ${pageSize}',
      total: 'Sider i alt: ${total}',
      jumpTo: 'Gå til',
      page: ' side',
    },
    Select: { emptyText: 'Ingen resultater', createText: 'Opret' },
    Table: {
      emptyText: 'Ingen resultater',
      pageText: 'Viser ${currentStart} til ${currentEnd} af ${total}',
    },
  },
  nn: {
    code: 'nn',
    Form: { optional: '(valfritt)' },
    Modal: { confirm: 'Stadfest', cancel: 'Avbryt' },
    Pagination: {
      pageSize: 'Element per side: ${pageSize}',
      total: 'Sider i alt: ${total}',
      jumpTo: 'Gå til',
      page: ' side',
    },
    Select: { emptyText: 'Ingen resultat', createText: 'Opprett' },
    Table: {
      emptyText: 'Ingen resultat',
      pageText: 'Viser ${currentStart} til ${currentEnd} av ${total}',
    },
  },
  sr: {
    code: 'sr',
    Form: { optional: '(опционално)' },
    Modal: { confirm: 'Потврди', cancel: 'Откажи' },
    Pagination: {
      pageSize: 'Ставки по страници: ${pageSize}',
      total: 'Укупно страница: ${total}',
      jumpTo: 'Иди на',
      page: ' страницу',
    },
    Select: { emptyText: 'Нема резултата', createText: 'Креирај' },
    Table: {
      emptyText: 'Нема резултата',
      pageText: 'Приказ од ${currentStart} до ${currentEnd} од укупно ${total}',
    },
  },
  hu: {
    code: 'hu',
    Form: { optional: '(nem kötelező)' },
    Modal: { confirm: 'Megerősítés', cancel: 'Mégse' },
    Pagination: {
      pageSize: 'Elemek oldalanként: ${pageSize}',
      total: 'Oldalak száma: ${total}',
      jumpTo: 'Ugrás',
      page: '. oldal',
    },
    Select: { emptyText: 'Nincs találat', createText: 'Létrehozás' },
    Table: {
      emptyText: 'Nincs találat',
      pageText: 'Megjelenítve: ${currentStart}–${currentEnd} / ${total}',
    },
  },
} satisfies Record<CustomSemiLanguage, SemiOverrides>;
