import {
  useSyncExternalStore,
  useContext,
  useRef,
  useEffect,
} from "https://esm.sh/preact/compat";

export function useStoreData(store) {
  var subscribers = [];

  function subscribe(cb) {
    subscribers.push(cb);

    return function () {
      subscribers = subscribers.filter(function (sub) {
        return sub !== cb;
      });
    };
  }

  function set(input) {
    store = {
      ...store,
      ...input,
    };

    subscribers.forEach(function (cb) {
      cb();
    });
  }

  function get() {
    return store;
  }

  return {
    subscribe,
    get,
    set,
  };
}

export function useSelector(Context, selector) {
  var store = useContext(Context);

  return useSyncExternalStore(store.subscribe, function () {
    return selector(store.get());
  });
}

export function useRenderTracker() {
  var ref = useRef();
  var count = useRef(0);
  ++count.current;

  useEffect(function () {
    if (ref.current) {
      ref.current.animate(
        [
          { boxShadow: "inset 0 0 0 2px rgba(250, 250, 250, 0.7)" },
          { boxShadow: "inset 0 0 0 2px transparent" },
        ],
        { duration: 700, easing: "ease-out" },
      );
    }
  });

  return { ref: ref, count: count.current };
}
