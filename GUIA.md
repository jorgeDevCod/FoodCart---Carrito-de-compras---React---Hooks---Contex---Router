# FoodCart — Guía estratégica de desarrollo
## Orden de archivos y flujo de aprendizaje

---

## 🗂️ Estructura final del proyecto

```
foodcart/
├── public/
│   ├── favicon.svg
│   └── _redirects          ← Netlify: SPA routing
│
├── src/
│   ├── main.tsx             ← [1] Entry point
│   ├── App.tsx              ← [2] Router + Providers
│   ├── vite-env.d.ts
│   │
│   ├── styles/
│   │   └── global.css       ← [3] Variables CSS + reset global
│   │
│   ├── types/
│   │   └── index.ts         ← [4] TODAS las interfaces TypeScript
│   │
│   ├── utils/
│   │   └── index.ts         ← [5] Funciones puras reutilizables
│   │
│   ├── hooks/
│   │   ├── useLocalStorage.ts  ← [6] Persistencia en localStorage
│   │   └── useFetch.ts         ← [7] Fetch genérico con AbortController
│   │
│   ├── context/
│   │   ├── cartReducer.ts   ← [8] Lógica pura del carrito
│   │   └── CartContext.tsx  ← [9] Provider + hook useCart
│   │
│   ├── components/
│   │   ├── ui/
│   │   │   ├── NutriscoreBadge.tsx / .module.css  ← [10]
│   │   │   ├── SkeletonCard.tsx    / .module.css  ← [11]
│   │   │   └── QtyControl.tsx     / .module.css  ← [12]
│   │   │
│   │   ├── layout/
│   │   │   ├── Navbar.tsx / .module.css  ← [13]
│   │   │   └── Footer.tsx / .module.css  ← [14]
│   │   │
│   │   ├── products/
│   │   │   └── ProductCard.tsx / .module.css  ← [15]
│   │   │
│   │   └── cart/
│   │       └── OrderSummary.tsx / .module.css  ← [16]
│   │
│   └── pages/
│       ├── HomePage.tsx         / .module.css  ← [17]
│       ├── ProductsPage.tsx     / .module.css  ← [18]
│       ├── ProductDetailPage.tsx/ .module.css  ← [19]
│       ├── CartPage.tsx         / .module.css  ← [20]
│       ├── formReducer.ts                      ← [21]
│       └── CheckoutPage.tsx    / .module.css   ← [22]
│
├── index.html
├── vite.config.ts
├── tsconfig.json
└── package.json
```

---

## 🧭 Orden estratégico de implementación

El orden sigue la dependencia real entre módulos:
**no puedes escribir X sin haber escrito Y antes.**

```
Fundaciones → Lógica → Componentes → Páginas → Ensamblaje
```

---

### FASE 1 — Fundaciones (sin React, sin JSX)

Empieza aquí. Estos archivos no dependen de nada más.
Si cometes un error de tipos aquí, TypeScript te lo dice inmediatamente
antes de escribir una sola línea de componente.

| # | Archivo | ¿Qué aprendes? |
|---|---------|----------------|
| 1 | `tsconfig.json` + `vite.config.ts` | Configurar paths (`@/`) para imports limpios |
| 2 | `src/styles/global.css` | Variables CSS como design tokens, reset, animaciones globales |
| 3 | `src/types/index.ts` | Modelar el dominio en TypeScript antes de codear |
| 4 | `src/utils/index.ts` | Funciones puras sin efectos secundarios — fáciles de testear |

**Por qué empezar por los tipos:**
Definir `RawProduct`, `Product`, `CartItem`, `CartContextValue` antes de
cualquier componente te fuerza a pensar en el dominio.
¿Qué datos necesita la app? ¿Cómo fluyen?
Los errores de tipos aparecen temprano, cuando son baratos de corregir.

---

### FASE 2 — Custom Hooks (lógica reutilizable)

Los hooks no dependen de ningún componente.
Son funciones de TypeScript puro que usan la API de React.

| # | Archivo | Patrón clave |
|---|---------|--------------|
| 5 | `hooks/useLocalStorage.ts` | Lazy initialization, `as const` en tuplas |
| 6 | `hooks/useFetch.ts` | AbortController, genéricos `<T>`, estado derivado |

**Orden dentro de cada hook:**
1. Define la interfaz de retorno
2. Declara los estados con `useState`
3. Escribe el `useEffect` con cleanup
4. Retorna los valores

**Por qué los hooks antes que el Context:**
`CartContext` va a *usar* `useLocalStorage`.
Si lo escribes al revés, tendrás que refactorizar.

---

### FASE 3 — Estado global (Context + Reducer)

Ahora tienes los hooks listos. El Context los consume.

| # | Archivo | Patrón clave |
|---|---------|--------------|
| 7 | `context/cartReducer.ts` | Reducer puro: `(state, action) => newState` |
| 8 | `context/CartContext.tsx` | `useReducer` + `Context` + `useCallback` + `useMemo` |

**Regla de oro del reducer:**
Escríbelo como si fuera TypeScript puro sin React.
Si tu reducer no funciona en un test sin montar componentes,
hay lógica de UI metida donde no debe estar.

**Orden dentro del Context:**
1. Crea el contexto con `createContext<T>(null!)`
2. Escribe el Provider con `useReducer` + `useLocalStorage`
3. Agrega `useMemo` para los derivados (totales)
4. Agrega `useCallback` para las acciones del dispatch
5. Exporta el hook `useCart` con validación

---

### FASE 4 — Componentes UI (átomos)

Los componentes más pequeños, sin estado propio ni conexión al Context.
Son los bloques de construcción que los componentes más grandes reutilizan.

| # | Archivo | Por qué existe |
|---|---------|----------------|
| 9 | `ui/NutriscoreBadge` | Evita duplicar el badge en Card y Detail |
| 10 | `ui/SkeletonCard` | Placeholder de carga con forma de tarjeta |
| 11 | `ui/QtyControl` | Control de cantidad reutilizado en Cart y Detail |

**Patrón de cada componente UI:**
```
interfaz Props → JSX mínimo → CSS Module → export
```
Sin `useState`, sin `useEffect`, sin Context.
Si necesitas estado, el componente ya no es un átomo.

---

### FASE 5 — Componentes de Layout

Solo dos. Usan el Context (Navbar necesita `totalItems`).

| # | Archivo | Nota |
|---|---------|------|
| 12 | `layout/Navbar.tsx` | Usa `useLocation` para el link activo |
| 13 | `layout/Footer.tsx` | Puramente estático |

---

### FASE 6 — Componentes de dominio

Ya más complejos: usan Context, hooks y componentes UI.

| # | Archivo | Complejidad |
|---|---------|-------------|
| 14 | `products/ProductCard.tsx` | `useCart` + `useNavigate` + estado local `added` |
| 15 | `cart/OrderSummary.tsx` | Composición con `children` como slot |

**Patrón ProductCard:**
Recibe `RawProduct` (tipo de API) → normaliza con `normalizeProduct()` →
renderiza. La transformación sucede en el componente, no antes.
Así las páginas solo pasan datos crudos y el Card sabe qué hacer con ellos.

**Patrón OrderSummary con children:**
```tsx
<OrderSummary>
  <button>Ir al pago</button>   ← CartPage
</OrderSummary>

<OrderSummary>
  <button>Pagar</button>        ← CheckoutPage
</OrderSummary>
```
El mismo componente, distinto botón según el contexto.
Evita crear `OrderSummaryCart` y `OrderSummaryCheckout`.

---

### FASE 7 — Páginas

Las páginas son "orchestrators": conectan hooks, componentes y navegación.
No tienen mucha lógica propia — la delegan a hooks y componentes.

| # | Archivo | Patrón principal |
|---|---------|-----------------|
| 16 | `pages/HomePage.tsx` | Datos estáticos, solo navegación |
| 17 | `pages/ProductsPage.tsx` | `useSearchParams` como fuente de verdad de filtros |
| 18 | `pages/ProductDetailPage.tsx` | `useParams` + fetch por ID |
| 19 | `pages/CartPage.tsx` | Consume Context, delega UI a componentes |
| 20 | `pages/formReducer.ts` | Reducer + validación del formulario (separado de la página) |
| 21 | `pages/CheckoutPage.tsx` | `useReducer` local + sub-componentes locales |

**Por qué `formReducer.ts` está separado de `CheckoutPage.tsx`:**
La función de validación y el reducer son lógica pura.
Separarlos de la página permite testearlos sin montar el componente.
Si `CheckoutPage` crece, no tienes un archivo de 400 líneas con todo mezclado.

---

### FASE 8 — Ensamblaje

Los últimos dos archivos que unen todo.

| # | Archivo | Rol |
|---|---------|-----|
| 22 | `App.tsx` | Router + CartProvider + Layout |
| 23 | `main.tsx` | `createRoot` + `StrictMode` + import CSS global |

**Por qué `App.tsx` antes que `main.tsx`:**
`main.tsx` solo importa `App`. Si `App` tiene errores, aparecen antes.

---

## ⚡ Comandos de arranque

```bash
# 1. Instalar dependencias
npm install

# 2. Desarrollo con hot reload
npm run dev

# 3. Type check manual
npx tsc --noEmit

# 4. Build de producción
npm run build

# 5. Preview del build
npm run preview
```

---

## 🧠 Patrones cubiertos y dónde verlos

| Patrón | Archivo(s) |
|--------|-----------|
| Lazy State Initialization | `useLocalStorage.ts` → `useState(() => ...)` |
| AbortController / cleanup | `useFetch.ts` → `return () => controller.abort()` |
| Genéricos TypeScript | `useFetch<T>`, `useLocalStorage<T>` |
| Reducer puro (testeable) | `cartReducer.ts` |
| useReducer + Context | `CartContext.tsx` |
| useMemo para derivados | `CartContext.tsx` → `totalItems`, `totalPrice` |
| useCallback para estabilidad | `CartContext.tsx` → `addItem`, `removeItem` |
| URL como fuente de verdad | `ProductsPage.tsx` → `useSearchParams` |
| useParams para rutas dinámicas | `ProductDetailPage.tsx` |
| Formulario controlado + validación | `CheckoutPage.tsx` + `formReducer.ts` |
| CSS Modules (scope local) | Todos los componentes |
| Composition con children | `OrderSummary.tsx` |
| Normalización en la frontera | `utils/index.ts` → `normalizeProduct()` |
| Separación lógica/UI | `formReducer.ts` separado de `CheckoutPage.tsx` |

---

## 🚀 Deploy en Netlify

1. Sube el proyecto a GitHub
2. Conecta el repo en [netlify.com](https://netlify.com)
3. Build command: `npm run build`
4. Publish directory: `dist`
5. El archivo `public/_redirects` ya maneja el routing SPA

---

