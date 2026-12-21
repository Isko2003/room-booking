import { useState, type FormEvent } from 'react';

interface Props {
  placeholder: string;
  onAdd: (name: string) => Promise<boolean>;
}

export function AddForm({ placeholder, onAdd }: Props) {
  const [name, setName] = useState('');

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (await onAdd(name)) setName('');
  }

  return (
    <form className="add" onSubmit={submit}>
      <input
        aria-label={placeholder}
        placeholder={placeholder}
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
      />
      <button aria-label="Add">+</button>
    </form>
  );
}
