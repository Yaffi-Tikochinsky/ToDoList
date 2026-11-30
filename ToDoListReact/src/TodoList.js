import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import service from './service.js';

// Two-digit counter for the status board, e.g. 4 -> "04"
const pad = (n) => String(n).padStart(2, '0');

function TodoList() {
  const [newTodo, setNewTodo] = useState("");
  const [todos, setTodos] = useState([]);
  const navigate = useNavigate();

  function logout() {
    service.logout();
    navigate('/login');
  }

  async function getTodos() {
    const todos = await service.getTasks();
    setTodos(todos);
  }

  async function createTodo(e) {
    e.preventDefault();
    await service.addTask(newTodo);
    setNewTodo("");//clear input
    await getTodos();//refresh tasks list (in order to see the new one)
  }

  async function updateCompleted(todo, isComplete) {
    await service.setCompleted(todo.id, isComplete);
    await getTodos();//refresh tasks list (in order to see the updated one)
  }

  async function deleteTodo(id) {
    await service.deleteTask(id);
    await getTodos();//refresh tasks list
  }

  useEffect(() => {
    getTodos();
  }, []);

  // Counts are computed from the list, not stored, so they always match the rows
  const total = todos.length;
  const done = todos.filter(todo => todo.isComplete).length;
  const open = total - done;

  return (
    <section className="todoapp">
      <header className="header">
        <h1>todos</h1>
        <button className="logout-btn" onClick={logout}>Logout</button>
      </header>

      <div className="layout">
        <div className="list-col">
          <form className="new-todo-form" onSubmit={createTodo}>
            <input className="new-todo" aria-label="New task" placeholder="Well, let's take on the day" value={newTodo} onChange={(e) => setNewTodo(e.target.value)} />
            <button type="submit" className="add-btn">Add</button>
          </form>

          {total === 0 && <p className="empty">No departures yet. Add a task above to start the board.</p>}

          <ul className="todo-list">
            {todos.map(todo => {
              return (
                <li className={todo.isComplete ? "completed" : ""} key={todo.id}>
                  <div className="view">
                    <input className="toggle" type="checkbox" aria-label={`Mark "${todo.name}" as done`} defaultChecked={todo.isComplete} onChange={(e) => updateCompleted(todo, e.target.checked)} />
                    <label>{todo.name}</label>
                    <span className="status">{todo.isComplete ? "ARRIVED" : "DEPARTS"}</span>
                    <button className="destroy" aria-label={`Delete "${todo.name}"`} onClick={() => deleteTodo(todo.id)}>×</button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        <aside className="board" aria-label="Status board">
          <p className="board-label">STATUS BOARD · TODAY</p>
          <div className="stat">
            <p className="count">{pad(open)}</p>
            <p className="count-label">DEPARTS</p>
          </div>
          <div className="stat stat-done">
            <p className="count">{pad(done)}</p>
            <p className="count-label">ARRIVED</p>
          </div>
          <div className="flaps" role="img" aria-label={`${done} of ${total} tasks arrived`}>
            {todos.map(todo => (
              <span key={todo.id} className={todo.isComplete ? "flap on" : "flap"} />
            ))}
          </div>
        </aside>
      </div>
    </section>
  );
}

export default TodoList;
