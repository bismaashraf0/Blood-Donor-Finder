import React, { useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Provider, useDispatch, useSelector } from 'react-redux';
import { store, RootState } from './redux/store';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from './firebase/config';
import { setUser, setLoading } from './redux/authSlice';

// Components
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ProtectedRoute } from './components/ProtectedRoute';

// Pages
import { Home } from './pages/Home';
import { Register } from './pages/Register';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { BecomeDonor } from './pages/BecomeDonor';
import { FindBlood } from './pages/FindBlood';
import { DonorDetails } from './pages/DonorDetails';
import { EmergencyRequests } from './pages/EmergencyRequests';
import { About } from './pages/About';
import { Contact } from './pages/Contact';
import { FAQ } from './pages/FAQ';
import { AdminPanel } from './pages/AdminPanel';

const AppContent: React.FC = () => {
  const dispatch = useDispatch();
  const { isInitialized } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      dispatch(setLoading(true));
      if (firebaseUser) {
        try {
          // Fetch additional profile fields (like role, phone) from 'users' collection
          const userDocRef = doc(db, 'users', firebaseUser.uid);
          const userDocSnap = await getDoc(userDocRef);
          
          if (userDocSnap.exists()) {
            const profile = userDocSnap.data();
            dispatch(setUser({
              uid: firebaseUser.uid,
              name: profile.name || firebaseUser.displayName || 'User',
              email: firebaseUser.email || '',
              phone: profile.phone || firebaseUser.phoneNumber || '',
              role: profile.role || 'user',
              createdAt: profile.createdAt || new Date().toISOString(),
            }));
          } else {
            // Fallback profile if user document does not exist yet (Google sign-in edge-case)
            dispatch(setUser({
              uid: firebaseUser.uid,
              name: firebaseUser.displayName || 'Google User',
              email: firebaseUser.email || '',
              phone: firebaseUser.phoneNumber || '',
              role: 'user',
              createdAt: new Date().toISOString(),
            }));
          }
        } catch (err) {
          console.error('Error syncing user details from Firestore:', err);
          dispatch(setUser({
            uid: firebaseUser.uid,
            name: firebaseUser.displayName || 'Google User',
            email: firebaseUser.email || '',
            phone: firebaseUser.phoneNumber || '',
            role: 'user',
            createdAt: new Date().toISOString(),
          }));
        }
      } else {
        dispatch(setUser(null));
      }
    });

    return () => unsubscribe();
  }, [dispatch]);

  if (!isInitialized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white dark:bg-slate-950 transition-colors duration-200">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-12 h-12 border-4 border-red-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-500 dark:text-gray-400 font-medium">Initializing session, please wait...</p>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 transition-colors duration-200">
        <Navbar />
        
        {/* Main interactive viewport */}
        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/register" element={<Register />} />
            <Route path="/login" element={<Login />} />
            
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/become-donor"
              element={
                <ProtectedRoute>
                  <BecomeDonor />
                </ProtectedRoute>
              }
            />
            
            <Route path="/find-blood" element={<FindBlood />} />
            <Route path="/donor/:id" element={<DonorDetails />} />
            <Route path="/emergency" element={<EmergencyRequests />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/faq" element={<FAQ />} />
            
            <Route
              path="/admin"
              element={
                <ProtectedRoute requireAdmin={true}>
                  <AdminPanel />
                </ProtectedRoute>
              }
            />
            
            {/* Catch-all route redirecting back to landing page */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        
        <Footer />
      </div>
    </Router>
  );
};

export default function App() {
  return (
    <Provider store={store}>
      <AppContent />
    </Provider>
  );
}
