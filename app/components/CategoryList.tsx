import type { Category, CategoryId } from "../menu-data";

type CategoryListProps = {
  categories: readonly Category[];
  activeId: CategoryId;
  onSelect: (id: CategoryId) => void;
};

export function CategoryList({
  categories,
  activeId,
  onSelect,
}: CategoryListProps) {
  return (
    <nav className="menu-nav" aria-label="Categorias do cardápio">
      <ul className="menu-categories">
        {categories.map(({ id, label }) => (
          <li key={id}>
            <button
              type="button"
              className="menu-category"
              data-long={label.length > 9}
              aria-pressed={id === activeId}
              onClick={() => onSelect(id)}
            >
              <span className="menu-category__label">{label}</span>
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
