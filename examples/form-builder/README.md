# AI-Powered Dynamic Form Builder Example

This example demonstrates how to use ArkJS to build a "Form Architect" application where users can generate and modify forms using natural language.

## Features

- **Generative UI**: Users can describe a form, and the AI will build it structurally.
- **Complex State Management**: The AI manages an array of `Field` objects, adding, removing, and modifying properties.
- **Visual Feedback**: Real-time preview of the generated form.
- **Structured Tools**: Uses `useAction` with Zod schemas to define clear boundaries for AI manipulation.

## Setup

1.  **Navigate to the example directory:**
    ```bash
    cd examples/form-builder
    ```

2.  **Install dependencies:**
    ```bash
    pnpm install
    ```

3.  **Configure Environment Variables:**
    Copy `.env.example` to `.env.local`:
    ```bash
    cp .env.example .env.local
    ```
    Add your API key:
    ```bash
    OPENAI_API_KEY=sk-...
    ```
    *(Note: The example includes a Mock provider that works without an API key for basic "survey" and "remove" commands if no key is provided.)*

4.  **Run the development server:**
    ```bash
    pnpm dev
    ```

5.  **Open in Browser:**
    Navigate to `http://localhost:3000`.

## How to Use

Use the chat interface on the bottom right to instruct the AI.

### Example Prompts

**1. Create a Form:**
> "Create a registration form for a cooking class."
> "Build a customer feedback survey."

**2. Add Fields:**
> "Add a phone number field."
> "Add a dropdown for T-Shirt Size with options Small, Medium, Large."

**3. Modify Fields:**
> "Make the dietary restrictions required."
> "Change the email placeholder to 'user@example.com'."
> "Change the comments field to a textarea."

**4. Remove Fields:**
> "Remove the experience level field."
> "Actually, delete the Name field."

## Key Concepts Demonstrated

- **`useAction`**: Defining tools for the AI (add/update/remove fields).
- **Zod Schemas**: Validating AI output structure.
- **State Updates**: Updating React state based on AI tool calls.
- **Mock Provider**: Testing AI interactions without API costs.
