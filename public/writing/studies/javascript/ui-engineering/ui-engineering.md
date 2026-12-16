---
title: "UI Engineering"
subtitle: "How Frontend Frameworks work."
tags:
  - "JavaScript"
  - "Frameworks"
  - "Studies"
date: "May 2026"
timestamp: "05/16/2026"
---

## UI Principles

UI Engineering consists of two principles: displaying content on the screen, and
letting the user interact with it.

## HTML

Instead of drawing pixels imperatively, HTML provides a declarative code-writing
style to create elements in a Web Page.

```HTML
<!DOCTYPE html>
<html>
<body>
  <div>Hello, World</div>
  <input/>
</body>
</html>
```

`body` and `div` are like commands read by the Web Browser when parsing the HTML
file. It is natural to think that elements in a Web Page are HTML elements, but
they're DOM elements. To simplify, HTML can be seen as a "script file".

## WebCore

The WebCore is the collection of Web Browser features that handles the process
from reading the HTML file to displaying the elements on the screen.

The parsing process reads the HTML file, in order, and creates the Document
Object Model, the living object from the C++ Browser Runtime that stores the
elements.

The CSS parsing process works similarly to HTML, but it creates the CSSOM, which
is a C++ object that contains the stylesheet.

The DOM and CSSOM are then combined into the Render Tree, which the Layout and
Render Engines use to display each element:

- **Layout Engine**: Maps the elements' position, size, etc., based on the
  current device.

- **Render Engine**: Creates the Bitmap Image of the elements and draws them on
  the screen every 16ms.

![](/writing/studies/javascript/ui-engineering/web-core.png)

## JavaScript

Since HTML is a "script file", it is read only once by the Web Browser. So, how
do we create and manage data? How do we access the real DOM from the Web Browser
Runtime?

JavaScript acts as a control panel to communicate with the C++ DOM. Through
**WebIDL**, the current state of the DOM is "translated" from C++ to JavaScript.

Any Web API (DOM, Timer, Console) must follow WebIDL specification for
communication between runtimes (JavaScript and C++).

### DOM API

```JavaScript
var jsDiv = document.querySelector("div");
```

`document.querySelector("div")` returns the DOM element in its current state,
wrapped in a JavaScript object that holds a hidden link to its C++ counterpart.

#### Getters/Setters

The `textContent` property is a getter/setter.

```JavaScript
var jsDiv = document.querySelector("div");

console.log(jsDiv.textContent + " " + "from getter"); // Hello, World from getter

jsDiv.textContent = "Hello, World from setter"; // Setting new value to real DOM
```

The getter returns the current `textContent` value of the element. It reaches
the value through the hidden link that points to the C++ DOM element.

The setter updates the current value of `textContent`, and its new value is
automatically reflected in the Web Page.

## Data and Pixels

A simple `<div>Hello, World</div>` does not represent any kind of data, but
pixels on the screen, and pixels are not actually data.

So, underlying data and pixels are two separate things. Strategies can be
adopted to make data and pixels as close as possible.

Modern applications have hundreds of interactive elements being updated all the
time. As the application grows, it becomes hard to reason about DOM manipulation
if we don't adopt a clear strategy to handle data and view.

```JavaScript
var jsDiv = document.querySelector("div");
var jsInput = document.querySelector("input");

jsInput.oninput = function (event) {
  jsDiv.textContent = event.target.value; // affect view
};

jsInput.onclick = function () {
  jsDiv.textContent = "I was clicked"; // affect view
};
```

The example above lacks a unified point to handle side effects on the view.

### One-way data binding

There are many strategies to handle UI Engineering. One-way data binding means
that the user can only change the underlying data (in our case, from
JavaScript), and its update reflects the current view.

```JavaScript
var jsDiv = document.querySelector("div");
var jsInput = document.querySelector("input");
var data;

function converter() {
  jsDiv.textContent = data;
}

jsInput.oninput = function (event) {
  data = event.target.value;
  converter();
};

jsInput.onclick = function () {
  data = "I was clicked";
  converter();
};
```

### Virtual DOM

The Virtual DOM comes as a strategy to have more control over DOM manipulation.
The DOM is represented as a plain JavaScript object.

```JavaScript
var vDOM = [
  {
    type: "div",
    children: [
      {
        type: "div",
        children: ["Hello, World"],
      },
      {
        type: "input",
      },
    ],
  },
];

var jsBody = document.querySelector("body");
jsBody.replaceChildren(...createDOM(vDOM));

// ************************************* //

function createDOM(vDOM) {
  var nodes = vDOM.map(function (vNode) {
    var node = createNode(vNode);

    return node;
  });

  return nodes;
}

function createNode(vNode) {
  if (typeof vNode == "string") {
    var node = document.createTextNode(vNode);
    return node;
  }

  var { type, props, children } = vNode;

  var node = document.createElement(type);

  if (props) {
    Object.entries(props).forEach(function ([key, value]) {
      node[key] = value;
    });
  }

  if (children && children.length > 0) {
    children.forEach(function (childVNode) {
      var childNode = createNode(childVNode);

      node.appendChild(childNode);
    });
  }

  return node;
}
```

### UI Components

UI Components provide a declarative code-writing style to create virtual nodes
in the Virtual DOM.

```JavaScript
render();

// ************************************* //

function render() {
  var vDOM = [App()];

  var jsBody = document.querySelector("body");
  jsBody.replaceChildren(...createDOM());
}

function createVNode(type, props, ...children) {
  return {
    type,
    props,
    children,
  };
}

function App() {
  // UI Component
  return createVNode("div", {}, createVNode("div", {}, "Hello, World"), createVNode("input", {}));
}
```

### Data binding with Hooks

UI Components don't do much without data, except for static websites.

The One-way data binding strategy can be achieved by combining Hooks with UI
Components. Hooks create stateful data that updates the view when changed.

```JavaScript
// Hook (Mimics ES Module)
var useState = (function IIFE() {
  var value; // private, persisted by closure

  return function (initialValue) {
    if (value == null) value = initialValue;

    return [value, setValue];

    // ******************* //

    function setValue(nextValue) {
      value = nextValue;

      render();
    }
  };
})();

render();

// ************************************* //

function App() {
  var [data, setData] = useState("");

  function handleInput(event) {
    setData(event.target.value);
  }

  return createVNode("div", {}, createVNode("div", {}, "Hello, World" || data), createVNode("input", { oninput: handleInput }));
}
```

The `setData` state Hook will trigger `render` to update the Virtual DOM and
update the DOM afterwards.

### Diffing and Reconciliation

The current solution replaces the DOM entirely without checking which node in
the DOM was updated. Obviously, the `input` loses focus every time the user
types something.

To solve that, the Virtual DOM can be used to apply a diff algorithm before
committing any mutation to the real DOM, by checking the previous and the
current state of `App`.

```JavaScript
var render = (function IFEE() {
  var vDOM; // private, persisted by closure

  return function () {
    var previousVDOM = vDOM;
    var currentVDOM = [App()];

    var jsBody = document.querySelector("body");

    if (previousVDOM) {
      diff(previousVDOM, currentVDOM, jsBody);
    } else {
      jsBody.replaceChildren(...createDOM(currentVDOM));
    }

    vDOM = [App()];
  };
})();

render();

// ************************************* //

function diff(previousVDOM, currentVDOM, parentDOM) {
  currentVDOM.forEach(function (currentVNode, index) {
    var previousVNode = previousVDOM[index];
    var domNode = parentDOM.childNodes[index];

    if (typeof currentVNode == "string") {
      if (currentVNode != previousVNode) {
        domNode.textContent = currentVNode;
      }
      return;
    }

    diff(previousVNode.children, currentVNode.children, domNode);
  });
}
```

By making this check, optimization techniques and modifications can be applied
before committing updates to the real DOM. Essentially, these strategies are the
foundation of how frontend frameworks work, but with a higher level of
complexity to handle performance and priority issues in DOM manipulation.

## What's Next?

In a future post I'll dive deeper into React's Fiber Architecture and how it
handles the DOM manipulation discussed here.
