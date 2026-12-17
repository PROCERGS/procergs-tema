import messages from './messages';

const destination = (title) => ({
  title,
  widget: 'object_browser',
  mode: 'link',
  allowExternals: true,
});

const list = (title, addMessage, properties, required = []) => ({
  title,
  widget: 'object_list',
  schema: {
    title,
    addMessage,
    fieldsets: [
      { id: 'default', title: 'Conteúdo', fields: Object.keys(properties) },
    ],
    properties,
    required,
  },
});

const columnsField = list('Colunas', 'Adicionar coluna', {
  sections: list(
    'Seções',
    'Adicionar seção',
    {
      title: { title: 'Título da seção' },
      destination: destination('Destino do título (opcional)'),
      items: list(
        'Links',
        'Adicionar link',
        {
          title: { title: 'Texto do link' },
          destination: destination('Destino do link'),
        },
        ['title', 'destination'],
      ),
    },
    ['title'],
  ),
});

const columnsEditor = (columns = []) => ({
  ...columnsField,
  schemaExtender: (schema, column) => {
    const choices = columns.flatMap((other, index) =>
      other['@id'] === column['@id']
        ? []
        : [[other['@id'], `Coluna ${index + 1}`]],
    );
    if (!choices.length) return schema;

    const sections = schema.properties.sections;
    return {
      ...schema,
      properties: {
        ...schema.properties,
        sections: {
          ...sections,
          schemaExtender: (sectionSchema) => ({
            ...sectionSchema,
            fieldsets: [
              {
                ...sectionSchema.fieldsets[0],
                fields: [...sectionSchema.fieldsets[0].fields, 'moveToColumn'],
              },
            ],
            properties: {
              ...sectionSchema.properties,
              moveToColumn: {
                title: 'Mover para outra coluna',
                choices,
              },
            },
          }),
        },
      },
    };
  },
});

const FooterBlockSchema = ({ intl, data, profiles = [] }) => ({
  title: intl.formatMessage(messages.footer),
  description: intl.formatMessage(messages.description),
  fieldsets: [
    {
      id: 'default',
      title: 'Links do rodapé',
      fields: data?.customLinks ? ['customLinks', 'columns'] : ['customLinks'],
    },
    {
      id: 'social',
      title: 'Redes sociais',
      fields: ['socialNetworks'],
    },
    {
      id: 'behavior',
      title: intl.formatMessage(messages.behavior),
      fields: ['allowOverlay'],
    },
  ],
  properties: {
    socialNetworks: {
      title: 'Redes exibidas no rodapé',
      description: profiles.length
        ? 'Selecione as redes na ordem de exibição.'
        : 'Cadastre as URLs em Configurações do site → Mídias sociais.',
      widget: 'select',
      type: 'array',
      isMulti: true,
      noValueOption: true,
      disabled: !profiles.length,
      choices: profiles.map(({ id, title }) => [id, title]),
    },
    customLinks: {
      title: 'Personalizar links',
      description: 'Desative para usar os links da navegação do site.',
      type: 'boolean',
      default: false,
    },
    columns: columnsEditor(data?.columns),
    allowOverlay: {
      title: intl.formatMessage(messages.allowOverlay),
      description:
        'Quando habilitado, o fundo do último Grupo da página pode aparecer sob este bloco.',
      type: 'boolean',
      default: true,
    },
  },
  required: [],
});

export default FooterBlockSchema;
