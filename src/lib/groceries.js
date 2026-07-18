// Built-in "standard grocery size" table. Given an ingredient name, guess the
// package the store actually sells it in (size + unit) so the app can round a
// recipe amount up to whole containers. Prices are still entered by hand.
//
// Sizes use units that stay compatible with how the ingredient is usually
// measured in recipes (e.g. garlic is sold as a head, but recipes say "cloves",
// so the package is expressed as ~10 cloves). Everything here is a reasonable US
// default, not a guarantee — the user can override any of it.

const TABLE = [
  // Dairy & eggs
  { keywords: ['buttermilk'], size: 1, unit: 'quart' },
  { keywords: ['almond milk', 'oat milk', 'soy milk'], size: 0.5, unit: 'gallon' },
  { keywords: ['milk'], size: 1, unit: 'gallon' },
  { keywords: ['heavy cream', 'whipping cream'], size: 1, unit: 'pint' },
  { keywords: ['half and half', 'half-and-half'], size: 1, unit: 'quart' },
  { keywords: ['sour cream'], size: 16, unit: 'oz' },
  { keywords: ['cream cheese'], size: 8, unit: 'oz' },
  { keywords: ['shredded cheese', 'cheddar', 'mozzarella', 'parmesan', 'cheese'], size: 8, unit: 'oz' },
  { keywords: ['yogurt', 'greek yogurt'], size: 32, unit: 'oz' },
  { keywords: ['butter'], size: 1, unit: 'lb' },
  { keywords: ['eggs', 'egg'], size: 1, unit: 'dozen' },

  // Baking & pantry staples
  { keywords: ['brown sugar'], size: 2, unit: 'lb' },
  { keywords: ['powdered sugar', 'confectioners sugar'], size: 2, unit: 'lb' },
  { keywords: ['sugar'], size: 4, unit: 'lb' },
  { keywords: ['flour'], size: 5, unit: 'lb' },
  { keywords: ['baking soda'], size: 1, unit: 'lb' },
  { keywords: ['baking powder'], size: 8, unit: 'oz' },
  { keywords: ['salt'], size: 26, unit: 'oz' },
  { keywords: ['vanilla', 'vanilla extract'], size: 2, unit: 'floz' },
  { keywords: ['olive oil'], size: 25, unit: 'floz' },
  { keywords: ['vegetable oil', 'canola oil', 'cooking oil'], size: 48, unit: 'floz' },
  { keywords: ['honey'], size: 12, unit: 'oz' },
  { keywords: ['rice'], size: 2, unit: 'lb' },
  { keywords: ['pasta', 'spaghetti', 'macaroni', 'penne', 'noodles'], size: 1, unit: 'lb' },
  { keywords: ['oats', 'oatmeal'], size: 42, unit: 'oz' },
  { keywords: ['peanut butter'], size: 16, unit: 'oz' },
  { keywords: ['jelly', 'jam'], size: 18, unit: 'oz' },
  { keywords: ['ketchup'], size: 32, unit: 'oz' },
  { keywords: ['mustard'], size: 12, unit: 'oz' },
  { keywords: ['mayonnaise', 'mayo'], size: 30, unit: 'floz' },
  { keywords: ['soy sauce'], size: 15, unit: 'floz' },
  { keywords: ['broth', 'stock'], size: 32, unit: 'floz' },
  { keywords: ['tomato paste'], size: 6, unit: 'oz' },
  { keywords: ['tomato sauce'], size: 15, unit: 'oz' },
  { keywords: ['diced tomatoes', 'crushed tomatoes', 'canned tomatoes'], size: 14.5, unit: 'oz' },
  { keywords: ['black beans', 'kidney beans', 'pinto beans', 'chickpeas', 'beans'], size: 15, unit: 'oz' },
  { keywords: ['coffee'], size: 12, unit: 'oz' },
  { keywords: ['bread'], size: 1, unit: 'each' },
  { keywords: ['tortillas'], size: 10, unit: 'each' },

  // Produce (mostly bought by the piece)
  { keywords: ['garlic'], size: 10, unit: 'clove' },
  { keywords: ['onion'], size: 1, unit: 'each' },
  { keywords: ['potato', 'potatoes'], size: 1, unit: 'each' },
  { keywords: ['tomato', 'tomatoes'], size: 1, unit: 'each' },
  { keywords: ['bell pepper'], size: 1, unit: 'each' },
  { keywords: ['carrot', 'carrots'], size: 1, unit: 'each' },
  { keywords: ['lemon'], size: 1, unit: 'each' },
  { keywords: ['lime'], size: 1, unit: 'each' },
  { keywords: ['banana', 'bananas'], size: 1, unit: 'each' },
  { keywords: ['apple', 'apples'], size: 1, unit: 'each' },
  { keywords: ['avocado'], size: 1, unit: 'each' },
  { keywords: ['cucumber'], size: 1, unit: 'each' },
  { keywords: ['zucchini'], size: 1, unit: 'each' },
  { keywords: ['lettuce'], size: 1, unit: 'each' },

  // Meat & seafood (usually by weight)
  { keywords: ['chicken breast', 'chicken thigh', 'chicken'], size: 1, unit: 'lb' },
  { keywords: ['ground beef', 'ground turkey', 'beef', 'steak'], size: 1, unit: 'lb' },
  { keywords: ['pork', 'pork chop'], size: 1, unit: 'lb' },
  { keywords: ['bacon'], size: 12, unit: 'oz' },
  { keywords: ['sausage'], size: 1, unit: 'lb' },
  { keywords: ['salmon', 'fish', 'tilapia'], size: 1, unit: 'lb' },
  { keywords: ['shrimp'], size: 1, unit: 'lb' },
]

// Suggest a standard package for an ingredient name. Returns { size, unit } or
// null. When several keywords match, the longest (most specific) wins so
// "brown sugar" beats "sugar" and "chicken breast" beats "chicken".
export function suggestPackage(name) {
  const n = String(name ?? '').trim().toLowerCase()
  if (!n) return null
  let best = null
  let bestLen = 0
  for (const entry of TABLE) {
    for (const kw of entry.keywords) {
      if (n.includes(kw) && kw.length > bestLen) {
        best = entry
        bestLen = kw.length
      }
    }
  }
  return best ? { size: best.size, unit: best.unit } : null
}
