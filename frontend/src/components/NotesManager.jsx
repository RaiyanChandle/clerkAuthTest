import { useState, useEffect } from "react";
import { useAuth } from "@clerk/react";

const NotesManager = () => {
    const { getToken } = useAuth();
    const [notes, setNotes] = useState([]);
    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const [error, setError] = useState(null);

    const fetchNotes = async () => {
        try {
            const token = await getToken();
            const response = await fetch("http://localhost:3000/notes", {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            if (!response.ok) throw new Error("Failed to fetch notes");
            const data = await response.json();
            setNotes(data);
        } catch (err) {
            setError(err.message);
        }
    };

    useEffect(() => {
        fetchNotes();
    }, []);

    const handleCreateNote = async (e) => {
        e.preventDefault();
        if (!title || !content) return;

        try {
            const token = await getToken();
            const response = await fetch("http://localhost:3000/notes", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ title, content })
            });
            if (!response.ok) throw new Error("Failed to create note");

            setTitle("");
            setContent("");
            fetchNotes();
        } catch (err) {
            setError(err.message);
        }
    };

    const handleDeleteNote = async (id) => {
        try {
            const token = await getToken();
            const response = await fetch(`http://localhost:3000/notes/${id}`, {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            if (!response.ok) throw new Error("Failed to delete note");
            fetchNotes();
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div>
            <h2>My Notes</h2>
            {error && <p style={{ color: "red" }}>{error}</p>}

            <form onSubmit={handleCreateNote}>
                <div>
                    <input
                        type="text"
                        placeholder="Note Title"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                    />
                </div>
                <div>
                    <textarea
                        placeholder="Note Content"
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                    ></textarea>
                </div>
                <button type="submit">Add Note</button>
            </form>

            <hr />

            {notes.length === 0 ? (
                <p>No notes yet. Create one above!</p>
            ) : (
                <ul>
                    {notes.map((note) => (
                        <li key={note._id}>
                            <h3>{note.title}</h3>
                            <p>{note.content}</p>
                            <button onClick={() => handleDeleteNote(note._id)}>Delete</button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};

export default NotesManager;
