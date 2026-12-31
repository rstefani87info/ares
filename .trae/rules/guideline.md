# ARES DEVELOPMENT GUIDELINES

## Purpose

This document defines the development principles and conventions that AI agents must follow when working on the aReS framework and its sector modules.

Treat these rules as project conventions, not optional stylistic suggestions. When existing code appears to conflict with a rule, inspect the surrounding implementation and report the conflict before making broad changes. Do not silently introduce a new convention.

## 1. ECOSYSTEM AND MODULE ORGANIZATION

aReS modules are divided into two categories:

1. **Helper modules**
   - Contain functions and classes implementing simple algorithms for the data types and concepts belonging to a specific sector.
   - Provide reusable, focused building blocks.
   - Should keep their responsibilities narrow and their behavior predictable.

2. **Infrastructure modules**
   - Define the framework itself, its mechanisms, and its capabilities.
   - Provide the infrastructure through which the ecosystem operates.

**Repository rule:**

- One sector module corresponds to one Git repository.
- Preserve this sector-oriented repository boundary.
- Do not merge unrelated sector modules into a single repository unless the project owner explicitly requests it.

**Package Configuration:**

- All modules must explicitly declare `"type": "module"` in their `package.json` file to enforce ECMAScript Modules (ESM) usage.

Do not assume that every helper must depend on the framework infrastructure. Check the actual package architecture and existing dependency rules before introducing such a dependency.

## 2. FUNDAMENTAL DESIGN PRINCIPLES

Apply SOLID principles throughout the codebase:

- **Single Responsibility**: each function, class, and module should have a clear, focused responsibility.
- **Open/Closed**: extend behavior without unnecessarily modifying stable code.
- **Liskov Substitution**: derived classes must remain usable wherever their base type is expected.
- **Interface Segregation**: avoid forcing consumers to depend on methods they do not need.
- **Dependency Inversion**: high-level logic should not be unnecessarily coupled to low-level implementation details.

Use inheritance when it represents a meaningful and appropriate relationship between types. Avoid artificial inheritance hierarchies.

## 3. ATOMIC HELPERS, REUSE, AND CONTROL FLOW

Centralization and code reuse are core aReS principles.

Whenever an algorithm is implemented: 
- Analyze it and split it into small, atomic sub-algorithms whenever practical. 
- Implement those reusable sub-algorithms as helpers. 
- Give each helper one clear purpose. 
- Compose complex behavior from these smaller helpers. 
- Reuse an existing helper when it already provides the required behavior. 
- Before creating a new helper, search the current module and relevant aReS dependencies for an equivalent implementation. 
- Avoid duplicated logic and parallel implementations of the same algorithm.

Minimize conditional statements (especially repeated or deeply nested `if` statements) inside functions as much as reasonably possible.

Prefer clear alternatives where appropriate, such as: 
- polymorphism and inheritance; 
- delegation to specialized helpers; 
- strategy objects or functions; 
- lookup tables and maps; 
- early returns and guard clauses.

Do not eliminate a simple conditional if doing so would make the code more complex, obscure, or harder to maintain. The goal is simpler and more reusable logic, not abstraction for its own sake.

## 4. EXCEPTION AND ERROR MESSAGE CONVENTION

Exceptions must be identified by an error code rather than relying on a hard-coded, user-facing message.

The error codes are originally expressed in camelCase and they must be collected in a single `errors.js` file per language under:

```text
src/errors/<languageCode>/errors.js
```

For example, the error codes such as `invalidArgument` and `nameRequired` are mapped inside:

```text
src/errors/it-IT/errors.js
```

and the file will export an object containing all the error translations:

```javascript
export default {
  invalidArgument: "Argomento non valido",
  nameRequired: "Il nome è obbligatorio"
};
```

Use the project’s established error-code format and lookup mechanism. Do not invent a different directory convention or embed localized messages directly in exception logic.

Keep error identity separate from its translated presentation: 
- The code identifies the error. 
- The `errors.js` file supplies the language-specific text. 
- The application or framework resolves the appropriate message.

When adding an error: 
1. Identify a stable, meaningful camelCase error code. 
2. Add or update the corresponding `src/errors/<languageCode>/errors.js` vocabularies. 
3. Follow the existing JSON structure and localization conventions. 
4. Ensure the thrown exception exposes the expected error code.

Do not assume a translation key structure that is not already established by the module. Inspect neighboring error vocabularies first.

## 5. TEST FILE CONVENTION

For every JavaScript (`.js`) or JSX (`.jsx`) file that contains at least one nested function, create a corresponding test file named after the source file with the suffix `.test.js`.

Examples:

```text
arrayHelper.js       -> arrayHelper.test.js
dataProcessor.jsx    -> dataProcessor.test.js
```

Tests must: 
- Verify the behavior of the source file. 
- Cover normal cases and relevant edge cases. 
- Verify error behavior where applicable. 
- Prefer isolated tests for atomic helpers. 
- Follow the test framework and conventions already used by the repository.

Do not introduce a different test framework or test-file naming scheme without explicit authorization.

## 6. INTERNATIONALIZED DOCLET COMMENTS

Use Doclet-style comments:

```javascript
/**
 * ...
 */
```

Doclet descriptions must be internationalized. A description is a localization key, not hard-coded prose.

The key convention is:

```text
doclets.<fileName>.<key>
```

For example:

```javascript
/**
 * @description doclets.arrayHelper.sortArray
 */
```

The key must refer to the corresponding resource in the project’s Doclet vocabulary.

When adding or changing Doclet documentation: 
- Use the exact source file name as the file-name segment. 
- Use a meaningful camelCase key. 
- Add or update the matching localized vocabulary entry. 
- Follow the existing vocabulary structure and language conventions. 
- Do not replace localization keys with literal descriptions unless explicitly requested by the project owner.

## 7. NAMING CONVENTION: camelCase ONLY

Use camelCase exclusively for: 
- JavaScript file names; 
- JSX file names; 
- JSON file names; 
- JSON keys; 
- identifiers and property keys introduced in code.

Examples:

```text
arrayHelper.js
arrayHelper.test.js
errorMessages.json
invalidArgument
```

Do not introduce kebab-case, snake_case, or PascalCase for these names.

Examples to avoid:

```text
array-helper.js
array_helper.js
ArrayHelper.js
```

Preserve externally imposed names when a tool, runtime, or existing public API requires an exact spelling. Do not rename public APIs or files blindly: check references and compatibility first, and ask before making a breaking change.

## 8. WORKING PROCEDURE FOR AI AGENTS

Before changing code: 
1. Inspect the repository structure and package metadata. 
2. Identify whether the target belongs to a helper module or an infrastructure module. 
3. Read nearby implementations, tests, error vocabularies, and Doclet resources to learn the repository’s established details. 
4. Search for existing helpers and utilities before implementing new logic. 
5. Identify public APIs and dependencies that could be affected. 
6. Keep the change limited to the requested scope.

While implementing: 
- Follow SOLID principles. 
- Break algorithms into reusable atomic helpers. 
- Avoid duplicated code. 
- Minimize conditional complexity without sacrificing clarity. 
- Use error codes and localized JSON vocabularies. 
- Follow the test and Doclet conventions. 
- Use camelCase for all applicable names. 
- Preserve compatibility unless a breaking change is explicitly requested.

After implementing: 
1. Run the relevant tests. 
2. Run the repository’s available linting and validation commands when appropriate. 
3. Check that required `.test.js` files exist. 
4. Check that error codes resolve to the correct vocabulary paths. 
5. Check that Doclet keys have matching localized resources. 
6. Review the final diff for unrelated changes, duplication, and naming violations. 
7. Report what changed, which tests and checks were run, and any unresolved issues.

## 9. ITERATIVE DEVELOPMENT WORKFLOW

To emulate the project owner's development technique, follow these steps during implementation:

- **Start with the Core**: Begin developing the primary class or functions of interest, striving to make the logic as complete as possible within that context.
- **Extract and Generalize**: When you realize that portions of the code could be more useful if exported from a `.js` file to the current module's scope, or moved to a more generic and relevant module, extract and transfer them.
- **Maximize Reuse**: Recycle existing functions and dependencies as much as possible, whether they are already included in the module or need to be added. For example, helper modules like `data/arrays` and `data/text` are highly utilized and should be leveraged.
- **Test Everything**: For every `.js` file created or modified, create a corresponding test file and thoroughly test the behavior of every function, class, and its methods.

## 10. DECISION RULES AND UNCERTAINTY

These guidelines define the conventions supplied for aReS. They do not define every implementation detail.

When a detail is not specified: 
- Inspect the existing repository and follow its established implementation. 
- Prefer the smallest change consistent with these guidelines. 
- Do not invent framework APIs, lifecycle behavior, dependency rules, JSON schemas, or build procedures. 
- Clearly distinguish verified project behavior from a proposed improvement. 
- Ask the project owner when an unresolved choice could affect architecture, public APIs, compatibility, or data formats.

Do not treat an AI-generated assumption as an established aReS specification.

## 11. ESLINT AND CODE COMPLEXITY

All produced code must strictly comply with the workspace ESLint rules.

When resolving `complexity` rule violations within methods, use one or more of the following strategies:
- **Extract Helper Functions**: Break down the code into smaller, focused helper functions. Evaluate whether these helpers could be generally useful and consider exporting them.
- **Use `ifElseCase`**: For complex or deeply nested `if/else` statements, utilize the `ifElseCase` function from `@ares/flow` (located in `flow/src/index.js`).
- **Leverage aReS Helpers**: Utilize existing helpers provided by the aReS ecosystem. However, ensure that doing so does not introduce cyclic imports or create tight coupling between modules that should remain independent.

## 12. PRIORITY

The project owner’s explicit instructions for the current task take priority over general guidance in this document.

Otherwise, follow these guidelines consistently across all aReS repositories and modules.
