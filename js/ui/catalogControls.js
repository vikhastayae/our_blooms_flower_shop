import { calculateCurrentPrice } from "../utils/pricing.js";

export function filterAndSortProducts(products, options) {
    const queryWords = options.query
        .trim()
        .toLocaleLowerCase()
        .split(/\s+/)
        .filter(Boolean);

    let result = products.filter((product) => {
        const searchableText = [
            product.name,
            ...product.composition.map((item) => item.flower),
        ]
            .join(" ")
            .toLocaleLowerCase();

        // Каждое введённое слово должно встретиться
        // в названии букета или названии цветка.
        const matchesQuery = queryWords.every((word) =>
            searchableText.includes(word)
        );

        // Значение "limited" тоже означает, что товар доступен.
        const matchesAvailability =
            options.availability === "all" ||
            product.availability !== "out-of-stock";

        return matchesQuery && matchesAvailability;
    });

    if (options.sort === "price-asc") {
        result.sort((first, second) => {
            return (
                calculateCurrentPrice(first) -
                calculateCurrentPrice(second)
            );
        });
    } else if (options.sort === "price-desc") {
        result.sort((first, second) => {
            return (
                calculateCurrentPrice(second) -
                calculateCurrentPrice(first)
            );
        });
    }

    return result;
}