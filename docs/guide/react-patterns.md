# React Patterns

ArkJS integrates seamlessly with React's component model. Here are common patterns for building robust AI-powered interfaces.

## 1. Managing Local State

The most common pattern is updating local component state directly within an action. Since `execute` runs in the component's closure, it has access to state setters.

```tsx
function TodoList() {
  const [todos, setTodos] = useState<string[]>([]);

  useAction({
    name: 'addTodo',
    schema: z.object({ text: z.string() }),
    execute: async ({ text }) => {
      setTodos(prev => [...prev, text]);
      return { success: true };
    }
  }, 'TodoList');

  // ... render todos
}
```

## 2. Handling Async Operations & Loading States

The `state` object returned by `useAction` provides flags for loading, error, and success states.

```tsx
function DataFetcher() {
  const [data, setData] = useState(null);

  const [fetchData, state] = useAction({
    name: 'fetchData',
    schema: z.object({ query: z.string() }),
    execute: async ({ query }) => {
      const result = await fetch(`/api/search?q=${query}`).then(r => r.json());
      setData(result);
      return result;
    }
  }, 'DataFetcher');

  if (state.isPending) return <Spinner />;
  if (state.isError) return <ErrorDisplay error={state.error} />;

  return <DataView data={data} />;
}
```

## 3. Dependent State & Side Effects

Actions can trigger side effects like toasts or navigation.

```tsx
import { useRouter } from 'next/navigation';

function CheckoutForm() {
  const router = useRouter();

  useAction({
    name: 'submitOrder',
    schema: z.object({ address: z.string() }),
    execute: async ({ address }, ctx) => {
      // 1. Show processing toast
      ctx.showToast('Processing order...', 'info');
<<<<<<< HEAD

=======

>>>>>>> origin/main
      // 2. Perform logic
      await processPayment(address);

      // 3. Navigate
      router.push('/success');
<<<<<<< HEAD

=======

>>>>>>> origin/main
      return { orderId: '123' };
    }
  }, 'CheckoutForm');
  // ...
}
```

## 4. Nested Components & Scope

ArkJS automatically scopes actions to the component instance. If you render multiple instances of a component, each registers its own unique action ID (e.g., `Card.updateTitle_instance1`, `Card.updateTitle_instance2`).

This allows the AI to target a *specific* card on the screen.

```tsx
function Card({ id, initialTitle }) {
  const [title, setTitle] = useState(initialTitle);

  useAction({
    name: 'updateTitle',
    schema: z.object({ newTitle: z.string() }),
    execute: async ({ newTitle }) => {
      setTitle(newTitle);
    }
  }, `Card_${id}`); // Explicitly naming helps debugging

  return <div className="card">{title}</div>;
}

function Board() {
  return (
    <>
      <Card id="1" initialTitle="First" />
      <Card id="2" initialTitle="Second" />
    </>
  );
}
```

## 5. Optimistic UI

For instant feedback, update the state immediately. If the operation fails, revert it.

```tsx
useAction({
  name: 'deleteItem',
  schema: z.object({ id: z.string() }),
  execute: async ({ id }, ctx) => {
    const previous = items;
    setItems(current => current.filter(i => i.id !== id));

    try {
      await api.delete(id);
    } catch (err) {
      setItems(previous); // Revert on error
      ctx.showToast('Failed to delete', 'error');
      throw err;
    }
  }
}, 'List');
```
