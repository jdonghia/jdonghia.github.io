---
title: "Prototypes, Classes & Dynamic Scoping"
subtitle: "Prototype Inheritance, this keyword, OLOO and more"
tags:
  - "JavaScript"
  - "Studies"
date: "Ago 2026"
timestamp: "08/04/2026"
---

## Dynamic Scoping

The `this` keyword introduces "Dynamic Scoping" in JavaScript. `this` binding is
based on the function's call site.

### Types of Binding

#### Implicit Binding

```js
var person = {
  name: "John",
  sayHello() {
    return `Hello, my name is ${this.name}`;
  },
};

person.sayHello(); // Hello, my name is John
```

`this` is set to `person`, the object at the function's call site.

#### Dynamic Binding (Sharing)

```js
function sayHello() {
  return `Hello, my name is ${this.name}`;
}

var john = {
  name: "John",
  sayHello,
};

var mary = {
  name: "Mary",
  sayHello,
};

john.sayHello(); // Hello, my name is John

mary.sayHello(); // Hello, my name is Mary
```

Both objects have a property pointing to the same `sayHello` function reference.
`this` binds to each object dynamically.

#### Explicit Binding

```js
function sayHello() {
  return `Hello, my name is ${this.name}`;
}

var john = {
  name: "John",
};

var mary = {
  name: "Mary",
};

sayHello.call(john); // Hello, my name is John
// or
sayHello.apply(mary); // Hello, my name is Mary
```

The function is explicitly called with `this` pointing to `john` and `mary`,
using `call` or `apply`.

#### Hard Binding

```js
function sayHello() {
  return `Hello, my name is ${this.name}`;
}

var john = {
  name: "John",
};

var mary = {
  name: "Mary",
};

var boundedSayHello = sayHello.bind(john);

boundedSayHello(); // Hello, my name is John

boundedSayHello.call(mary); // Hello, my name is John
```

Calling the function with `bind` returns `boundedSayHello`, a new function with
`this` set to `person`. A hard bind cannot be overridden, except by the `new`
keyword's binding precedence.

#### Default Binding

```js
var person = {
  name: "John",
  sayHello() {
    return `Hello, my name is ${this.name}`;
  },
};

setTimeout(person.sayHello, 0); // Hello, my name is undefined

// function setTimeout(cb) {
//   cb(); // this is set to global/window
// }
```

`this` is set to global/window if none of the previous binding rules apply.

> Note: if strict mode `"use strict"` is enabled, a `TypeError` error is thrown
> instead of returning `undefined`.

### Binding Precedence

Function call follows binding precedence for `this`:

1. Was the function called with `new`? (covered in the next topic)

2. Is `call`, `apply`, or `bind` being used? **(Explicit/Hard Binding)**

3. Was the function called with a context object? **(Implicit Binding)**

4. Fallback to global/window. **(Default Binding)**

## Prototypes

The `new` keyword gives us a better understanding of Prototypal Inheritance in
JavaScript.

### new keyword

```js
function Vehicle(type) {
  this.type = type;
}

var vehicle = new Vehicle("Car");

vehicle.type; // Car
```

When calling a function with `new`:

1. A new empty object is created.

2. A link is established between the empty object and the function's prototype.

3. The function is called with `this` set to the new object.

4. The empty object is returned, unless the function explicitly returns
   something else.

Roughly speaking, the `new` keyword is doing this under the hood:

```js
function Vehicle(type) {
  var obj = Object.create(Vehicle.prototype); // steps 1 & 2

  obj.type = type; // step 3

  return obj; // step 4
}

var vehicle = Vehicle("Car");

vehicle.type; // Car
```

### Prototype Chain

The link between the new empty object and the function's prototype is what
matters. Any property can be set on the object, like a method:

```js
function Vehicle(type) {
  this.type = type;
}

Vehicle.prototype.getType = function () {
  return this.type;
};

var car = new Vehicle("Car");

var bus = new Vehicle("Bus");

car.getType(); // Car

bus.getType(); // Bus
```

JavaScript tries to find `getType` in `car` and `bus`, but it fails, so it goes
up one level in what is called the Prototype Chain. The next one is
`Vehicle.prototype`, which has the `getType` method, and `this` keeps pointing
to the objects at the call site.

At a deeper level, a function is a subtype of an object. Its creation comes with
an object portion, which is empty by default, and it is linked to another object
in the Prototype Chain called `Object.prototype`.

The `prototype` property points to the function's object portion. `prototype`
also has a reference back to the function, called `constructor`:

```js
car.constructor == Vehicle; // true

bus.constructor == Vehicle; // true
```

But the same explanation above for `getType` also applies to the `constructor`
property. `car` and `bus` don't have the `constructor` property, so it goes up
one level in the Prototype Chain and finds it in `Vehicle.prototype`.

> Note: That seems to imply that `car` and `bus` are constructed by the
> `Vehicle` function and not the `new` keyword.

```mermaid
graph BT
    null["null (level 0 chain)"]

    subgraph Object
        objFn(("function"))
        objProto["object"]
        objFn -- prototype --> objProto
        objProto -- constructor --> objFn
    end

    subgraph Vehicle
        vehFn(("function"))
        vehProto["object"]
        vehFn -- prototype --> vehProto
        vehProto -- constructor --> vehFn
    end

    car["object (car)"]
    bus["object (bus)"]

    objProto -- __proto__ --> null
    vehProto -- __proto__ --> objProto
    car -- new --> vehProto
    bus -- new --> vehProto
```

> Are `prototype` and `__proto__` the same thing?

No, their labels might be confusing. `prototype` returns the function's object
prototype, and `getPrototypeOf` returns the next object up in the Prototype
Chain. Also, the `__proto__` getter/setter is deprecated and was replaced by
`getPrototypeOf`.

### Method Sharing

With Prototypal Inheritance, objects created by `new` or attached to the
function's prototype can share the same function reference. Fundamentally,
that's how methods like `forEach` or `map` are found in arrays. This approach
avoids duplication of methods in every new object instance:

```js
function Vehicle(type) {
  this.type = type;

  this.getType = function () {
    return this.type;
  }; // created in every new instance
}
```

It's usually better to stick with Prototypal Inheritance, unless method
duplication is needed.

## Classes

To avoid relying on `prototype` to link objects, JavaScript provides the class,
a "syntactic sugar" approach:

```js
class Vehicle {
  constructor(type) {
    this.type = type;
  }

  getType() {
    return this.type;
  }
}

var vehicle = new Vehicle("Car");

vehicle.getType(); // Car
```

### Fixing this

But the JavaScript class system does not work like it does in other languages.

Usually, in languages like Java or C++, `this` automatically binds to the object
instance, not the call site. Even with the class syntax in JavaScript, `this`
still behaves the same way:

```js
class Vehicle {
  constructor(type) {
    this.type = type;
  }

  getModel() {
    return this.type;
  }
}

var vehicle = new Vehicle("Car");

setTimeout(vehicle.getModel, 0); // TypeError (class bodies are strict mode, so this is undefined)
```

#### Arrow functions & this

So developers try to solve that by using arrow functions:

```js
class Vehicle {
  constructor(type) {
    this.type = type;

    this.getModel = () => {
      return this.type;
    };
  }
}

var vehicle = new Vehicle("Car");

setTimeout(vehicle.getModel, 0); // Car
```

`this` is not defined in arrow functions, so it's resolved lexically in this
case. The binding precedence makes the constructor point to `vehicle` (the empty
object created by `new`).

But this is an unnatural solution, since you're trying to "fix" the default
behavior of `this`. And in a class-based system, you're declaring a method by
attaching it to a property, which is obviously a bad practice.

#### Forced Binding

Or even worse "fixes," like forcing hard or explicit binding in method calls.

```js
class Vehicle {
  constructor(type) {
    this.type = type;
  }

  getType() {
    return this.type;
  }
}

var vehicle = new Vehicle("Car");

setTimeout(vehicle.getType.bind(vehicle), 0); // Car

// or

var boundedGetType = vehicle.getType.bind(vehicle);

setTimeout(boundedGetType, 0); // Car
```

If you're frequently pushing hard or explicit binding in your program, you're
probably not using the right tool for the job. You're blocking dynamism, which
is the whole point of using `this`. Sometimes a module with closured data is
what you need.

### Shadowing & Polymorphism

Relative polymorphism is a very common feature in class-based systems. It means
calling a parent method that shares the child method's name, using `super`:

```js
class Vehicle {
  constructor(type) {
    this.type = type;
  }
  describe() {
    return "Generic vehicle: " + this.type;
  }
}

class Car extends Vehicle {
  constructor(type, brand) {
    super(type); // calls Vehicle's constructor
    this.brand = brand;
  }
  describe() {
    return super.describe() + " (brand: " + this.brand + ")"; // calls Vehicle's describe
  }
}

var car = new Car("Car", "Toyota");

car.describe(); // "Generic vehicle: Car (brand: Toyota)"
```

But there's no clean built-in way to achieve that by using pure prototype
features:

```js
function Vehicle(type) {
  this.type = type;
}

Vehicle.prototype.describe = function describe() {
  return "Generic vehicle: " + this.type;
};

var car = new Vehicle("Car");

car.describe = function describe() {
  var base = this.__proto__.describe.call(this); // "reach the shadowed one"
  return base + " (customized as a car)";
};

car.describe(); // "Generic vehicle: Car (customized as a car)"
```

`this.__proto__.describe.call(this)` is necessary to reach upper levels in the
Prototype Chain while keeping the `this` context bound to `car`.

#### Prototypal Inheritance x Object Oriented Programming

Developers have been trying to force the class system onto JavaScript without
realizing that they're actually dealing with a Prototype-based language, which
obviously won't behave like a class-based language, such as Java or C++.

Also, in a classical Object-Oriented system, you're conceptually copying down
into class instances in some cases. In Prototypal Inheritance, there are links
between objects in the chain.

### OLOO (Objects Linked to other Objects)

Isn't it better to fully embrace the prototypal nature of JavaScript instead of
using a tool that mixes both systems?

As I mentioned before, it would be bad to rely on the `prototype` property to
link objects. And it would also be a pain to remember how they are linked
through the Prototype Chain.

That's why Kyle Simpson, who inspired a big part of this study of mine, proposes
a better system for embracing the prototypal nature of JavaScript.

He mentions that Prototypal Inheritance is not a good term for the language's
paradigm, because it implies copying characteristics from parent to child, which
doesn't make much sense in a prototype system.

OLOO style uses `Object.create` and `Object.assign` to link objects through the
Prototype Chain:

```js
var Vehicle = {
  initVehicle(type) {
    this.type = type;
  },
  describeBase() {
    return "Generic vehicle: " + this.type;
  },
};

var Car = Object.assign(Object.create(Vehicle), {
  initCar(type, brand) {
    this.initVehicle(type); // delegates up to Vehicle, no super needed
    this.brand = brand;
  },
  describeCar() {
    return this.describeBase() + " (brand: " + this.brand + ")"; // plain delegated call
  },
});

var car = Object.create(Car);
car.initCar("Car", "Toyota");
car.describeCar(); // "Generic vehicle: Car (brand: Toyota)"
```

> Note: It's preferable to avoid shadowing usage in OLOO to prevent name
> collisions, except if shadowing is purposely implicit.
