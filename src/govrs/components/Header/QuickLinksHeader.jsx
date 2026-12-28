import React, { useId, useRef } from 'react';
import PropTypes from 'prop-types';
import { MenuHamburger, Search } from '@procergs/react-govrs-ds';
import defaultLogo from '@procergs/react-govrs-ds/components/Header/brasao-RS.svg';
import Icon from '@plone/volto/components/theme/Icon/Icon';
import upSVG from '@plone/volto/icons/up-key.svg';
import ButtonBlockBody from '../../blocks/button/ButtonBlockBody';
import { normalizeButton } from '../../blocks/button/normalizeButton';

const QuickLinksHeader = ({
  logo,
  logoHref,
  homeHref,
  siteTitle,
  showLogo,
  showTitle,
  button,
  isEditMode,
  menuItems,
  menuOpen,
  onMenuOpenChange,
  links,
  searchActive,
  onSearchActiveChange,
  onSearch,
  searchPlaceholder,
  searchInputAriaLabel,
}) => {
  const id = useId();
  const searchRef = useRef(null);
  const action = button && normalizeButton(button);

  const handleSearchActiveChange = (active) => {
    onSearchActiveChange(active);
    if (!active && searchRef.current?.contains(document.activeElement)) {
      searchRef.current.querySelector('.govrs-search__button--search')?.focus();
    }
  };

  const handleScrollTop = () => {
    const target = document.getElementById('main');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <header
      className="govrs-header-wrapper procergs-quick-links-header"
      data-menu-open={menuOpen ? 'true' : undefined}
    >
      <div className="govrs-header">
        <div className="procergs-quick-links-header__row">
          <div className="govrs-header__identity">
            <MenuHamburger
              id={`procergs-header-menu-${id}`}
              items={menuItems}
              open={menuOpen}
              onOpenChange={onMenuOpenChange}
            />
            {showLogo && (
              <a
                className="govrs-header__logo-link"
                href={logoHref}
                aria-label={siteTitle}
              >
                {logo || (
                  <img
                    className="govrs-header__logo-image"
                    src={defaultLogo}
                    alt=""
                  />
                )}
              </a>
            )}
            {showTitle && (
              <a className="govrs-header__title" href={homeHref}>
                {siteTitle}
              </a>
            )}
          </div>
          <div className="procergs-quick-links-header__actions">
            {!!links.length && (
              <nav
                className="procergs-quick-links-header__links"
                aria-label="Links fixos"
                aria-hidden={searchActive || undefined}
              >
                {links.map(({ id, title, href }) => (
                  <a
                    key={id}
                    href={href}
                    tabIndex={searchActive ? -1 : undefined}
                  >
                    {title}
                  </a>
                ))}
              </nav>
            )}
            <div
              ref={searchRef}
              className="procergs-quick-links-header__search"
              data-search-active={searchActive}
            >
              <Search
                active={searchActive}
                collapsible
                fullWidth
                onActiveChange={handleSearchActiveChange}
                onSearch={(term) => {
                  handleSearchActiveChange(false);
                  onSearch(term);
                }}
                placeholder={searchPlaceholder}
                inputAriaLabel={searchInputAriaLabel}
              />
            </div>
          </div>
          {action && (isEditMode || (action.href && button.title?.trim())) && (
            <div className="procergs-quick-links-header__button govrs-button-block">
              <ButtonBlockBody data={button} isEditMode={isEditMode} />
            </div>
          )}
        </div>
        <button
          type="button"
          className="govrs-header__scroll-top"
          aria-label="Voltar ao topo"
          onClick={handleScrollTop}
        >
          <Icon name={upSVG} size="1.25rem" ariaHidden />
        </button>
      </div>
    </header>
  );
};

QuickLinksHeader.propTypes = {
  logo: PropTypes.node,
  logoHref: PropTypes.string,
  homeHref: PropTypes.string,
  siteTitle: PropTypes.string.isRequired,
  showLogo: PropTypes.bool,
  showTitle: PropTypes.bool,
  button: PropTypes.object,
  isEditMode: PropTypes.bool,
  menuItems: PropTypes.arrayOf(PropTypes.object).isRequired,
  menuOpen: PropTypes.bool.isRequired,
  onMenuOpenChange: PropTypes.func.isRequired,
  links: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      title: PropTypes.string.isRequired,
      href: PropTypes.string.isRequired,
    }),
  ).isRequired,
  searchActive: PropTypes.bool.isRequired,
  onSearchActiveChange: PropTypes.func.isRequired,
  onSearch: PropTypes.func.isRequired,
  searchPlaceholder: PropTypes.string.isRequired,
  searchInputAriaLabel: PropTypes.string.isRequired,
};

export default QuickLinksHeader;
