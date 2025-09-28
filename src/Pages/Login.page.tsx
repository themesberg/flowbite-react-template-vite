import { Button, FloatingLabel } from "flowbite-react";
import axios from "axios";
import { loginSchema } from "../validations/login.joi";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useForm } from "react-hook-form";
import { joiResolver } from "@hookform/resolvers/joi";
import { useDispatch } from "react-redux";
import { userActions } from "../store/userSlice";
import { jwtDecode } from "jwt-decode";
import { TfiBolt } from "react-icons/tfi";
import { Link } from "react-router-dom";


type LoginFormData = {
  email: string;
  password: string;
};

const Login = () => {
  const dispatch = useDispatch();


 
  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm({
    defaultValues: {
      email: "",
      password: "",
    },
    mode: "onChange",
    resolver: joiResolver(loginSchema),
  });
  
  const onSubmit = async (formData: LoginFormData) => {
    try {
      const response = await axios.post(
        "http://localhost:8181/users/login",
        formData,
      );

      console.log("Login response:", response.data);

      // בדוק אם יש token בתגובה
      if (response.data && response.data.token) {
        const token = response.data.token;

        // וודא שה-token הוא string
        if (typeof token !== "string") {
          console.error("Token is not a string:", token);
          toast.error("Invalid token received from server");
          return;
        }

        // שמור את ה-token
        localStorage.setItem("token", token);
        axios.defaults.headers.common["x-auth-token"] = token;

        // פענח את ה-token
        const decodedToken = jwtDecode(token) as {
          id: string;
          isAdmin?: boolean;
          isBusiness?: boolean;
        };

        // אם יש user בתגובה, השתמש בו
        if (response.data.user) {
          dispatch(userActions.login(response.data.user));
          
        } else {
          // אחרת, קבל את פרטי המשתמש
          const userResponse = await axios.get(
            `http://localhost:8181/users/${decodedToken.id}`,
          );

          dispatch(
            userActions.login({
              user: userResponse.data,
              token: token,
            }),
          );
        }

        toast.success("Login successful!");
        
      } else {
        console.error("No token in response:", response.data);
        toast.error("Login failed - no token received");
      }
    } catch (error) {
      console.error("Login failed:", error);
      if (axios.isAxiosError(error) && error.response) {
        toast.error(error.response.data.message || "Login failed");
      } else {
        toast.error("Login failed");
      }
    }
  };
  return (
    <>
      <main className="flex h-screen w-[100%] flex-col bg-gray-100 dark:bg-gray-900">
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="m-auto mt-[40px] mb-[40px] w-[60%] rounded-lg border-3 border-blue-800 bg-white p-4 shadow sm:p-6 md:p-8 dark:border-blue-100 dark:bg-gray-800"
        >
          <h1 className="mb-4 text-4xl font-bold text-blue-800 dark:text-white">
            Login
          </h1>
          <h5 className="mb-4 text-2xl font-bold text-gray-700 dark:text-white">
            Please enter your credentials to login.
          </h5>
          <hr className="mb-6 border-gray-300" />

          <div className="mt-[50px] flex flex-col flex-wrap gap-4">
            <div className="flex w-[100%] flex-row flex-wrap items-center justify-center gap-[50px]">
              <div className="w-[260px]">
                <FloatingLabel
                  {...register("email")}
                  label="Email address"
                  type="email"
                  variant="filled"
                  className="mb-4 dark:bg-gray-800"
                  autoComplete="email"
                  color={errors.email ? "error" : "success"}
                ></FloatingLabel>
                {errors.email && (
                  <p className="mt-[-17px] mb-4 text-sm text-red-600 dark:text-red-500">
                    {errors.email.message}
                  </p>
                )}
              </div>{" "}
              <div className="w-[260px]">
                <FloatingLabel
                  {...register("password")}
                  label="Password"
                  type="password"
                  autoComplete="current-password"
                  variant="filled"
                  className="mb-4 dark:bg-gray-800"
                  color={errors.password ? "error" : "success"}
                ></FloatingLabel>
                {errors.password && (
                  <p className="mt-[-17px] mb-4 text-sm text-red-600 dark:text-red-500">
                    {errors.password.message}
                  </p>
                )}
              </div>
            </div>
            <p className="mb-4 text-sm text-gray-500 dark:text-gray-400">
              Don't have an account?{" "}
              <Link to="/signup" className="text-blue-600 dark:text-blue-500">
                Sign up
              </Link>
              <TfiBolt />
            </p>
          </div>
          <div className="flex flex-row items-center justify-center gap-4">
            <Button
              type="submit"
              disabled={!isValid}
              className="w-[300px] bg-gradient-to-br from-green-400 to-blue-600 text-white hover:bg-gradient-to-bl focus:ring-green-200 dark:focus:ring-green-800"
            >
              {isValid ? "Login" : "Please fill in all fields"}
              
            </Button>
          </div>
        </form>
      </main>
      <ToastContainer
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />
    </>
  );
};

export default Login;
