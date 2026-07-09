import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '../redux/store';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db, storage } from '../firebase/config';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { BLOOD_GROUPS, CITIES, BloodGroup, City } from '../utils/constants';
import { Heart, Save, AlertCircle, CheckCircle, User, MapPin, ShieldAlert, ArrowLeft, Camera, Upload, Loader2 } from 'lucide-react';

export const BecomeDonor: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    age: '',
    gender: 'Male',
    bloodGroup: 'O-' as BloodGroup,
    weight: '',
    city: 'Quetta' as City,
    area: '',
    address: '',
    phone: '',
    email: '',
    lastDonation: '',
    medicalConditions: '',
    availability: true,
    avatarUrl: '',
  });

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    // Attempt to load existing donor profile
    const loadDonorProfile = async () => {
      try {
        const donorRef = doc(db, 'donors', user.uid);
        const donorSnap = await getDoc(donorRef);
        
        if (donorSnap.exists()) {
          const data = donorSnap.data();
          setFormData({
            name: data.name || user.name || '',
            age: data.age?.toString() || '',
            gender: data.gender || 'Male',
            bloodGroup: (data.bloodGroup || 'O-') as BloodGroup,
            weight: data.weight?.toString() || '',
            city: (data.city || 'Quetta') as City,
            area: data.area || '',
            address: data.address || '',
            phone: data.phone || user.phone || '',
            email: data.email || user.email || '',
            lastDonation: data.lastDonation || '',
            medicalConditions: data.medicalConditions || '',
            availability: data.availability !== undefined ? data.availability : true,
            avatarUrl: data.avatarUrl || '',
          });
        } else {
          // No donor profile yet, pre-populate from users account doc
          setFormData((prev) => ({
            ...prev,
            name: user.name || '',
            phone: user.phone || '',
            email: user.email || '',
            avatarUrl: '',
          }));
        }
      } catch (err) {
        console.error('Error loading profile:', err);
      } finally {
        setLoading(false);
      }
    };

    loadDonorProfile();
  }, [user, navigate]);

  const handleImageUpload = (file: File) => {
    if (!user) return;
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (PNG, JPG, JPEG).');
      return;
    }
    // Limit to 4MB
    if (file.size > 4 * 1024 * 1024) {
      setError('Image size must be less than 4MB.');
      return;
    }

    setUploadingImage(true);
    setUploadProgress(0);
    setError(null);
    setSuccess(null);

    const storageRef = ref(storage, `profileImages/${user.uid}`);
    const uploadTask = uploadBytesResumable(storageRef, file);

    uploadTask.on(
      'state_changed',
      (snapshot) => {
        const progress = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
        setUploadProgress(progress);
      },
      (err) => {
        console.error('Image upload failed:', err);
        setError('Failed to upload image. Please check Storage configurations.');
        setUploadingImage(false);
      },
      async () => {
        try {
          const downloadUrl = await getDownloadURL(uploadTask.snapshot.ref);
          setFormData((prev) => ({ ...prev, avatarUrl: downloadUrl }));
          setSuccess('Profile image uploaded successfully!');
        } catch (err) {
          console.error('Failed to get download URL:', err);
          setError('Failed to retrieve uploaded image URL.');
        } finally {
          setUploadingImage(false);
        }
      }
    );
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleImageUpload(e.target.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleImageUpload(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData({ ...formData, [name]: checked });
    } else {
      setFormData({ ...formData, [name]: value });
    }

    if (error) setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    // Validation
    if (!formData.name.trim()) {
      setError('Full Name is required.');
      return;
    }
    const parsedAge = parseInt(formData.age);
    if (isNaN(parsedAge) || parsedAge < 18 || parsedAge > 65) {
      setError('You must be between 18 and 65 years old to donate blood.');
      return;
    }
    const parsedWeight = parseFloat(formData.weight);
    if (isNaN(parsedWeight) || parsedWeight < 50) {
      setError('You must weigh at least 50 kg to donate blood.');
      return;
    }
    if (!formData.area.trim()) {
      setError('Neighborhood Area is required.');
      return;
    }
    if (!formData.phone.trim()) {
      setError('Phone number is required.');
      return;
    }

    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const donorRef = doc(db, 'donors', user.uid);
      const donorProfilePayload = {
        userId: user.uid,
        name: formData.name,
        age: parsedAge,
        gender: formData.gender,
        bloodGroup: formData.bloodGroup,
        weight: parsedWeight,
        city: formData.city,
        area: formData.area,
        address: formData.address,
        phone: formData.phone,
        email: formData.email,
        lastDonation: formData.lastDonation,
        medicalConditions: formData.medicalConditions,
        availability: formData.availability,
        avatarUrl: formData.avatarUrl,
        createdAt: new Date().toISOString(),
      };

      await setDoc(donorRef, donorProfilePayload);
      setSuccess('Donor Profile saved successfully!');
      
      // Delay navigation slightly to let them read success message
      setTimeout(() => {
        navigate('/dashboard');
      }, 1500);
    } catch (err) {
      console.error('Error saving donor profile:', err);
      setError('Failed to save donor profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white dark:bg-slate-950 transition-colors duration-200">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-12 h-12 border-4 border-red-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-400 dark:text-slate-500 font-medium font-sans">Loading profile form...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 py-10 transition-colors duration-200 font-sans">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Back Link */}
        <button
          onClick={() => navigate('/dashboard')}
          className="mb-6 flex items-center space-x-1.5 text-xs font-bold text-slate-400 hover:text-slate-800 dark:text-slate-500 dark:hover:text-white transition-colors uppercase tracking-wider cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </button>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-900/60 overflow-hidden transition-colors duration-200">
          <div className="bg-red-600 px-6 py-8 sm:px-10 flex items-center space-x-4 text-white">
            <Heart className="w-10 h-10 fill-current animate-pulse shrink-0" />
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight font-display">Become a Lifesaving Donor</h1>
              <p className="text-red-100 text-xs sm:text-sm mt-1">Provide your details to register in our regional clinical database.</p>
            </div>
          </div>

          <form id="donor-profile-form" onSubmit={handleSubmit} className="p-6 sm:p-10 space-y-8">
            {error && (
              <div className="p-4 bg-red-50/50 dark:bg-red-950/20 border border-red-100/60 dark:border-red-900/30 rounded-xl flex items-start space-x-3 text-red-600 dark:text-red-400 text-sm">
                <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="p-4 bg-green-50/50 dark:bg-green-950/20 border border-green-100/60 dark:border-green-900/30 rounded-xl flex items-start space-x-3 text-green-600 dark:text-green-400 text-sm">
                <CheckCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <span>{success}</span>
              </div>
            )}

            {/* Section 1: Personal details */}
            <div className="space-y-4">
              <div className="flex items-center space-x-2 text-slate-900 dark:text-white border-b border-slate-50 dark:border-slate-800/50 pb-2">
                <User className="w-5 h-5 text-red-600" />
                <h2 className="text-base font-bold font-display">1. Personal Background</h2>
              </div>

              {/* Profile Photo Upload Block */}
              <div className="bg-slate-50 dark:bg-slate-900/40 p-5 rounded-2xl border border-slate-100 dark:border-slate-800/55 flex flex-col md:flex-row items-center gap-6">
                <div className="relative shrink-0 group">
                  {formData.avatarUrl ? (
                    <img
                      src={formData.avatarUrl}
                      alt="Avatar Preview"
                      referrerPolicy="no-referrer"
                      className="w-24 h-24 rounded-2xl object-cover border-2 border-red-500/10 shadow-sm"
                    />
                  ) : (
                    <div className="w-24 h-24 rounded-2xl bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 flex items-center justify-center border-2 border-dashed border-red-200 dark:border-red-900/40">
                      <Camera className="w-10 h-10" />
                    </div>
                  )}
                  {uploadingImage && (
                    <div className="absolute inset-0 bg-slate-950/70 rounded-2xl flex flex-col items-center justify-center text-white text-[10px] font-bold">
                      <Loader2 className="w-5 h-5 animate-spin text-red-500 mb-1" />
                      <span>{uploadProgress}%</span>
                    </div>
                  )}
                </div>

                <div
                  onDragOver={handleDragOver}
                  onDrop={handleDrop}
                  className="flex-1 w-full border-2 border-dashed border-slate-200 dark:border-slate-850 hover:border-red-500/50 dark:hover:border-red-500/50 rounded-2xl p-5 text-center transition-colors cursor-pointer"
                  onClick={() => document.getElementById('avatar-file-input')?.click()}
                >
                  <Upload className="w-6 h-6 text-slate-400 dark:text-slate-500 mx-auto mb-2" />
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Drag and drop your profile photo here, or <span className="text-red-600 hover:underline">browse</span>
                  </p>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 font-mono">
                    Supports PNG, JPG, JPEG up to 4MB.
                  </p>
                  <input
                    id="avatar-file-input"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={onFileChange}
                    disabled={uploadingImage}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="name" className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5">Full Name</label>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    className="block w-full px-4 py-3 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm transition-colors"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="age" className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5">Age (18-65)</label>
                    <input
                      id="age"
                      name="age"
                      type="number"
                      required
                      min="18"
                      max="65"
                      value={formData.age}
                      onChange={handleChange}
                      placeholder="e.g. 25"
                      className="block w-full px-4 py-3 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm transition-colors"
                    />
                  </div>
                  <div>
                    <label htmlFor="gender" className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5">Gender</label>
                    <select
                      id="gender"
                      name="gender"
                      value={formData.gender}
                      onChange={handleChange}
                      className="block w-full px-4 py-3 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm transition-colors"
                    >
                      <option>Male</option>
                      <option>Female</option>
                      <option>Other</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="bloodGroup" className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5">Blood Group</label>
                  <select
                    id="bloodGroup"
                    name="bloodGroup"
                    value={formData.bloodGroup}
                    onChange={handleChange}
                    className="block w-full px-4 py-3 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm transition-colors font-bold text-red-600"
                  >
                    {BLOOD_GROUPS.map((bg) => (
                      <option key={bg} value={bg}>{bg}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="weight" className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5">Weight (Min 50 kg)</label>
                  <input
                    id="weight"
                    name="weight"
                    type="number"
                    required
                    min="50"
                    value={formData.weight}
                    onChange={handleChange}
                    placeholder="e.g. 70"
                    className="block w-full px-4 py-3 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm transition-colors"
                  />
                </div>
              </div>
            </div>

            {/* Section 2: Contact & Location details */}
            <div className="space-y-4">
              <div className="flex items-center space-x-2 text-slate-900 dark:text-white border-b border-slate-50 dark:border-slate-800/50 pb-2">
                <MapPin className="w-5 h-5 text-red-600" />
                <h2 className="text-base font-bold font-display">2. Contact & Local Residence</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="city" className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5">City</label>
                  <select
                    id="city"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    className="block w-full px-4 py-3 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm transition-colors"
                  >
                    {CITIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="area" className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5">Neighborhood / Area Name</label>
                  <input
                    id="area"
                    name="area"
                    type="text"
                    required
                    value={formData.area}
                    onChange={handleChange}
                    placeholder="e.g. Sariab Road, Quetta"
                    className="block w-full px-4 py-3 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="phone" className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5">Contact Phone</label>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={handleChange}
                    className="block w-full px-4 py-3 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="email" className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5">Email Address</label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    className="block w-full px-4 py-3 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm transition-colors"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="address" className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5">Full Physical Address</label>
                <input
                  id="address"
                  name="address"
                  type="text"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="e.g. House 42, Street 3, Jinnah Road, Quetta"
                  className="block w-full px-4 py-3 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm transition-colors"
                />
              </div>
            </div>

            {/* Section 3: Clinical / Medical conditions */}
            <div className="space-y-4">
              <div className="flex items-center space-x-2 text-slate-900 dark:text-white border-b border-slate-50 dark:border-slate-800/50 pb-2">
                <ShieldAlert className="w-5 h-5 text-red-600" />
                <h2 className="text-base font-bold font-display">3. Clinical & Medical Profiles</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="lastDonation" className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5">Last Donation Date</label>
                  <input
                    id="lastDonation"
                    name="lastDonation"
                    type="date"
                    value={formData.lastDonation}
                    onChange={handleChange}
                    className="block w-full px-4 py-3 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm transition-colors"
                  />
                </div>

                <div className="flex items-center pt-6">
                  <input
                    id="availability"
                    name="availability"
                    type="checkbox"
                    checked={formData.availability}
                    onChange={handleChange}
                    className="w-5 h-5 text-red-600 bg-slate-100 border-slate-300 rounded-md focus:ring-red-500 dark:focus:ring-red-600 focus:ring-2 cursor-pointer"
                  />
                  <label htmlFor="availability" className="ml-3 text-sm font-semibold text-slate-800 dark:text-slate-200 cursor-pointer">
                    I am available to donate blood immediately
                  </label>
                </div>
              </div>

              <div>
                <label htmlFor="medicalConditions" className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5">Known Medical Conditions (If any)</label>
                <textarea
                  id="medicalConditions"
                  name="medicalConditions"
                  rows={3}
                  value={formData.medicalConditions}
                  onChange={handleChange}
                  placeholder="e.g. Hypertension, diabetes, active medications, allergic background. Write 'None' if clean."
                  className="block w-full px-4 py-3 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm transition-colors resize-none"
                />
              </div>
            </div>

            {/* Submit button */}
            <div className="pt-6 border-t border-slate-100 dark:border-slate-800 flex justify-end">
              <button
                id="donor-save-btn"
                type="submit"
                disabled={saving}
                className="px-8 py-4 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl disabled:opacity-50 transition-all flex items-center justify-center space-x-2 cursor-pointer shadow-xs"
              >
                {saving ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <Save className="w-5 h-5" />
                    <span>Save Profile Settings</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
