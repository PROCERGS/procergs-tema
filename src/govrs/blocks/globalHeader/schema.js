import messages from './messages';
import ButtonBlockSchema from '../button/schema';
import { MAX_QUICK_LINKS } from './quickLinks';

const quickLinksField = {
  title: 'Links fixos',
  description: `Adicione até ${MAX_QUICK_LINKS} links.`,
  widget: 'object_list',
  schema: {
    title: 'Link',
    addMessage: 'Adicionar link',
    fieldsets: [
      { id: 'default', title: 'Link', fields: ['title', 'destination'] },
    ],
    properties: {
      title: { title: 'Texto do link', type: 'string' },
      destination: {
        title: 'Destino',
        widget: 'object_browser',
        mode: 'link',
        allowExternals: true,
      },
    },
    required: ['title', 'destination'],
  },
};

const buttonFields = {
  title: 'buttonTitle',
  href: 'buttonHref',
  openLinkInNewTab: 'buttonOpenLinkInNewTab',
  colorPair: 'buttonColorPair',
  hoverColorPair: 'buttonHoverColorPair',
  icon: 'buttonIcon',
  iconPosition: 'buttonIconPosition',
};

export const getHeaderButton = (data) =>
  data?.variation === 'quickLinks' && data.showButton === true
    ? Object.fromEntries(
        Object.entries(buttonFields).map(([key, field]) => [key, data[field]]),
      )
    : undefined;

const HeaderBlockSchema = ({ intl, data }) => {
  const isDefault2 = data?.variation === 'default2';
  const isSecretariat = data?.variation === 'secretariat';
  const isQuickLinks = data?.variation === 'quickLinks';
  const button = getHeaderButton(data);
  const buttonSchema = button && ButtonBlockSchema({ intl, data: button });
  const buttonProperties = buttonSchema
    ? Object.fromEntries(
        Object.entries(buttonFields).map(([key, field]) => [
          field,
          buttonSchema.properties[key],
        ]),
      )
    : {};

  return {
    title: intl.formatMessage(messages.header),
    description: intl.formatMessage(messages.description),
    fieldsets: [
      {
        id: 'default',
        title: intl.formatMessage(messages.default),
        fields: isDefault2
          ? ['variation', 'showLogo']
          : [
              'variation',
              'showLogo',
              'showTitle',
              ...(isQuickLinks ? ['quickLinks'] : []),
              ...(isSecretariat ? ['subtitle', 'allowOverlay'] : []),
            ],
      },
      ...(isQuickLinks
        ? [
            {
              id: 'button',
              title: 'Botão',
              fields: ['showButton', ...Object.keys(buttonProperties)],
            },
          ]
        : []),
      ...(isDefault2
        ? [
            {
              id: 'appearance',
              title: intl.formatMessage(messages.appearance),
              fields: [
                'logoBackgroundColor',
                'logoBackgroundOpacity',
                'menuBackgroundColor',
                'menuBackgroundOpacity',
              ],
            },
          ]
        : []),
      ...(!isSecretariat
        ? [
            {
              id: 'behavior',
              title: intl.formatMessage(messages.behavior),
              fields: ['allowOverlay'],
            },
          ]
        : []),
    ],
    properties: {
      variation: {
        title: intl.formatMessage(messages.variation),
        choices: [
          ['default', 'Padrão'],
          ['quickLinks', 'Padrão com links fixos'],
          ['default2', 'Padrão 2'],
          ['secretariat', 'Secretaria'],
        ],
        default: 'default',
      },
      ...(isQuickLinks
        ? {
            showButton: {
              title: 'Exibir botão ao lado da busca',
              type: 'boolean',
              default: false,
            },
            ...buttonProperties,
            quickLinks: quickLinksField,
          }
        : {}),
      subtitle: {
        title: 'Órgão ou secretaria vinculada',
        description: 'Texto opcional exibido acima do nome do site.',
        type: 'string',
      },
      showLogo: {
        title: intl.formatMessage(messages.showLogo),
        description: 'Desmarque para retirar o logo do cabeçalho.',
        type: 'boolean',
        default: true,
      },
      showTitle: {
        title: intl.formatMessage(messages.showTitle),
        description: 'Desmarque para retirar o título do site do cabeçalho.',
        type: 'boolean',
        default: true,
      },
      logoBackgroundColor: {
        title: intl.formatMessage(messages.logoBackgroundColor),
        description: 'Escolha qualquer cor para a caixa do logo.',
        widget: 'color_input',
        default: '#ffffff',
      },
      logoBackgroundOpacity: {
        title: intl.formatMessage(messages.logoBackgroundOpacity),
        description: 'Use um valor entre 0 (transparente) e 1 (opaco).',
        type: 'number',
        minimum: 0,
        maximum: 1,
        default: 0.82,
      },
      menuBackgroundColor: {
        title: intl.formatMessage(messages.menuBackgroundColor),
        description: 'Escolha qualquer cor para a caixa do menu.',
        widget: 'color_input',
        default: '#172b36',
      },
      menuBackgroundOpacity: {
        title: intl.formatMessage(messages.menuBackgroundOpacity),
        description: 'Use um valor entre 0 (transparente) e 1 (opaco).',
        type: 'number',
        minimum: 0,
        maximum: 1,
        default: 0.78,
      },
      allowOverlay: {
        title: intl.formatMessage(messages.allowOverlay),
        description: isSecretariat
          ? 'Quando habilitado, o fundo do primeiro Grupo aparece sob a faixa superior. O menu mantém suas próprias cores.'
          : 'Quando habilitado, o fundo do primeiro Grupo da página pode aparecer sob este bloco.',
        type: 'boolean',
        default: true,
      },
    },
    required: buttonSchema?.required.map((key) => buttonFields[key]) ?? [],
  };
};

export default HeaderBlockSchema;
