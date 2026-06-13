import Dashboard from "./pages/Dashboard";
import LoginPage from "./pages/LoginPage";
import keycloak from "./auth/keycloak";
import "./App.css";

function App() {

  if (!keycloak.authenticated) {
    return <LoginPage />;
  }
  return <Dashboard />;
}

export default App;