import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAppDispatch } from "@/hooks/useAppDispatch";
import { useAppSelector } from "@/hooks/useAppSelector";
import { fetchProfile } from "@/features/auth/authApi";
import Loader from "@/components/Loader";

interface ProtectedRouteProps {
  children: React.ReactNode;
}

function ProtectedRoute({ children }: ProtectedRouteProps) {
  const dispatch = useAppDispatch();
  const { isAuthenticated, accessToken, user, isLoading } = useAppSelector((state) => state.auth);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const verifyAuth = async () => {
      if (isAuthenticated && user) {
        setChecking(false);
        return;
      }

      const token = accessToken ?? localStorage.getItem("accessToken");

      if (token) {
        const result = await dispatch(fetchProfile());
        if (fetchProfile.rejected.match(result)) {
          toast.error("Failed to load profile");
        }
      }

      setChecking(false);
    };

    void verifyAuth();
  }, [dispatch, accessToken, isAuthenticated, user]);

  if (isAuthenticated && user) {
    return <>{children}</>;
  }

  if (checking || isLoading) {
    return <Loader />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

export default ProtectedRoute;
