import keycloak from "../auth/keycloak";

export default function LoginPage() {

  const login = () => {
    keycloak.login({
      idpHint: "google"
    });
  };

  return (
    <div>
      <h1>Transit Pulse</h1>

      <button onClick={login}>
        Continue with Google
      </button>
    </div>
  );
}