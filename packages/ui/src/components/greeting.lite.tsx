import { useStore } from '@builder.io/mitosis';

export interface GreetingProps {
  name: string;
  onGreet?: (message: string) => void;
}

/**
 * Starter Mitosis component.
 * Author in React-style JSX; `mitosis build` emits Lit and Angular versions.
 */
export default function Greeting(props: GreetingProps) {
  const state = useStore({
    count: 0,
    get message() {
      return `${props.name} greeted ${state.count} time(s)`;
    },
    handleClick() {
      state.count += 1;
      props.onGreet?.(state.message);
    },
  });

  return (
    <div>
      <h2>Hello, {props.name}!</h2>
      <p>{state.message}</p>
      <button onClick={() => state.handleClick()}>Greet</button>
    </div>
  );
}
