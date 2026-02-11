# React Patterns

This guide covers advanced patterns for building interactive AI-powered UIs with ArkJS.

## 1. Optimistic Updates

Since actions return Promises, you can implement optimistic updates just like any other async operation.

```tsx
function LikeButton({ initialCount }) {
  const [likes, setLikes] = useState(initialCount);

  const likeAction = useAction(async () => {
    // Optimistic Update
    setLikes(prev => prev + 1);

    try {
      await api.likePost();
    } catch (e) {
      // Rollback
      setLikes(prev => prev - 1);
      throw e; // Let ArkJS handle the error
    }
  }, { name: 'likePost', schema: {} });

  return <button onClick={() => likeAction({})}>Like ({likes})</button>;
}
```

## 2. Shared Component State

Sometimes multiple actions need to share the same state context. Use `useArkState` at the top level of your component.

```tsx
function TodoList() {
  const [todos, setTodos] = useArkState([], 'TodoList');

  const addTodo = useAction(async ({ text }) => {
    setTodos(prev => [...prev, { id: Date.now(), text }]);
  }, { schema: { text: z.string() } });

  const removeTodo = useAction(async ({ id }) => {
    setTodos(prev => prev.filter(t => t.id !== id));
  }, { schema: { id: z.number() } });

  // Both actions now operate on the shared 'todos' state visible to AI
}
```

## 3. Composition: Using Actions as Props

You can pass actions down to child components. The child can trigger the action, but the logic remains in the parent where the state lives.

```tsx
function Parent() {
  const updateData = useAction(async (data) => { /* ... */ }, { ... });

  return <Child onUpdate={updateData} />;
}

function Child({ onUpdate }) {
  return <button onClick={() => onUpdate({ foo: 'bar' })}>Update</button>;
}
```

## 4. Conditional Rendering & Action Lifecycle

Actions are tied to the component lifecycle. If a component unmounts, its actions are unregistered.

*   **Pattern**: Use conditional rendering to show/hide tools based on UI state.
*   **Example**: Only show "Edit" actions when in "Edit Mode".

```tsx
function Card() {
  const [isEditing, setIsEditing] = useState(false);

  // This action is always available
  const toggleEdit = useAction(async () => setIsEditing(v => !v), { name: 'toggleEdit' });

  return (
    <div>
      {isEditing ? (
        <EditForm onSave={toggleEdit} />
      ) : (
        <DisplayView onEdit={toggleEdit} />
      )}
    </div>
  );
}

function EditForm({ onSave }) {
  // This action is only registered when the form is mounted!
  const saveChanges = useAction(async (data) => {
    await saveData(data);
    onSave();
  }, { name: 'saveChanges' });

  // ...
}
```

## 5. Error Handling

ArkJS catches errors thrown inside `execute` and exposes them via `action.error`.

```tsx
const myAction = useAction(async () => {
  throw new Error("Something went wrong!");
});

if (myAction.isError) {
  return <ErrorBanner message={myAction.error.message} />;
}
```
