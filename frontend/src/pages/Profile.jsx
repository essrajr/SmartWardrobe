import { useAuth } from "../context/AuthContext";

export default function Profile() {
  const { user } = useAuth();
  return (
    <div className="container py-4" style={{ maxWidth: 480 }}>
      <h2 className="mb-4">My profile</h2>
      <div className="card shadow-sm">
        <ul className="list-group list-group-flush">
          <li className="list-group-item"><strong>First name:</strong> {user.firstName}</li>
          <li className="list-group-item"><strong>Last name:</strong> {user.lastName}</li>
          <li className="list-group-item"><strong>Age:</strong> {user.age}</li>
          <li className="list-group-item"><strong>Email:</strong> {user.email}</li>
        </ul>
      </div>
    </div>
  );
}