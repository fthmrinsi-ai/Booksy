import { BrowserRouter,Routes,Route } from "react-router-dom";
import UserRoutes from "./user/routes/UserRoutes";
import AdminRoutes from "./Admin/routes/AdminRoutes";


function App() {
  return (
    <BrowserRouter>
    <Routes >
      <Route path="/*" element={<UserRoutes/>}/>

     <Route
          path="/admin/*"
          element={<AdminRoutes />}
        />

      </Routes>
     
    </BrowserRouter>
  );
}

export default App;