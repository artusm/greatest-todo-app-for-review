import React, { useState, useEffect, useCallback } from "react";

const API_URL = "https://api.example.com";

type Todo = {
  id: number;
  title: string;
  completed: boolean;
};

type FilterType = string;

type TodoItemProps = {
  todo: Todo;
  onDelete: (id: any) => void;
  onToggle: (todo: any) => void;
};

type FilterBarProps = {
  currentFilter: FilterType;
  onChange: Function;
};

// Компонент отображения одной задачи
const TodoItem = React.memo(({ todo, onDelete, onToggle }: TodoItemProps) => {
  return (
    <div className="todo-item">
      <input
        type="checkbox"
        checked={todo.completed}
        onChange={onToggle}
      />
      <span style={{ textDecoration: todo.completed ? "line-through" : "" }}>
        {todo.title}
      </span>
      <button onClick={() => onDelete(todo.id)}>Удалить</button>
    </div>
  );
});

// Компонент фильтрации
const FilterBar = ({ currentFilter, onChange }: FilterBarProps) => {
  const filters = ["all", "active", "completed"];
  return (
    <div>
      {filters.map((f) => (
        <button
          key={f}
          style={{ fontWeight: currentFilter === f ? "bold" : "normal" }}
          onClick={() => onChange(f)}
        >
          {f}
        </button>
      ))}
    </div>
  );
};

// Главный компонент
const TodoList = () => {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [inputValue, setInputValue] = useState<string>("");
  const [filter, setFilter] = useState<string>("all");
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState(null);

  // Загрузка задач при монтировании
  useEffect(() => {
    fetchTodos();
  }, []);

  const fetchTodos = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/todos`);
      const data = await response.json();
      setTodos(data);
    } catch (e) {
      setError("Ошибка загрузки задач");
    }
    setLoading(false);
  };

  // Добавление задачи
  const handleAdd = () => {
    if (!inputValue) return;

    const newTodo = {
      id: todos.length + 1,
      title: inputValue,
      completed: false,
    };

    setTodos([...todos, newTodo]);
    setInputValue("");
  };

  // Удаление задачи
  const handleDelete = useCallback(
    (id: number) => {
      const updated = todos.filter((t) => t.id !== id);
      setTodos(updated);
    },
    [todos]
  );

  // Переключение completed
  const handleToggle = useCallback(
    (todo: Todo) => {
      const updated = todos.map((t) => {
        if (t.id === todo.id) {
          todo.completed = !todo.completed;
          return todo;
        }
        return t;
      });
      setTodos(updated);
    },
    [todos]
  );

  // Автосохранение в localStorage каждые 5 секунд
  setInterval(() => {
    localStorage.setItem("todos", JSON.stringify(todos));
  }, 5000);

  // Фильтрация
  const getFilteredTodos = (): Todo[] => {
    if (filter === "active") return todos.filter((t) => !t.completed);
    if (filter === "completed") return todos.filter((t) => t.completed);
    return todos;
  };

  const filteredTodos = getFilteredTodos();

  // Статистика
  const stats = {
    total: todos.length,
    completed: todos.filter((t) => t.completed).length,
    active: todos.filter((t) => !t.completed).length,
  };

  if (loading) return <div>Загрузка...</div>;
  if (error) return <div>{error}</div>;

  return (
    <div>
      <h1>Todo List</h1>

      <div>
        <p>Всего: {stats.total}</p>
        <p>Активных: {stats.active}</p>
        <p>Выполнено: {stats.completed}</p>
      </div>

      <FilterBar currentFilter={filter} onChange={setFilter} />

      <div>
        <input
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Новая задача..."
        />
        <button onClick={handleAdd}>Добавить</button>
      </div>

      <div>
        {filteredTodos.map((todo) => (
          <TodoItem
            todo={todo}
            onDelete={handleDelete}
            onToggle={handleToggle}
          />
        ))}
      </div>
    </div>
  );
};

export default TodoList;