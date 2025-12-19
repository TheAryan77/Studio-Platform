import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import API from '../api/axios';
import { AuthContext } from '../context/AuthContext';
import useRazorpay from '../hooks/useRazorpay';

const ClassDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [classData, setClassData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [enrolling, setEnrolling] = useState(false);
  const { initiatePayment, processing } = useRazorpay();

  useEffect(() => {
    fetchClassDetails();
  }, [id]);

  const fetchClassDetails = async () => {
    try {
      const { data } = await API.get(`/classes/${id}`);
      setClassData(data.data);
      if (user) {
        setIsEnrolled(data.data.enrolledStudents?.includes(user._id));
      }
    } catch (error) {
      console.error('Error fetching class:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEnroll = async () => {
    if (!user) {
      navigate('/signin');
      return;
    }

    if (user.role === 'admin') {
      alert('Admins cannot enroll in classes');
      return;
    }

    setEnrolling(true);

    try {
      // If class is free, enroll directly
      if (classData.price === 0) {
        await API.post(`/classes/${id}/enroll`);
        alert('Successfully enrolled!');
        fetchClassDetails();
      } else {
        // If paid, initiate payment
        await initiatePayment(
          classData.price,
          id,
          classData.title,
          async (paymentDetails) => {
            // After successful payment, enroll the user
            await API.post(`/classes/${id}/enroll`);
            alert('Payment successful! You are now enrolled.');
            fetchClassDetails();
          }
        );
      }
    } catch (error) {
      alert(error.response?.data?.message || 'Enrollment failed');
    } finally {
      setEnrolling(false);
    }
  };

  const handleUnenroll = async () => {
    if (window.confirm('Are you sure you want to unenroll from this class?')) {
      try {
        await API.delete(`/classes/${id}/unenroll`);
        alert('Successfully unenrolled');
        fetchClassDetails();
      } catch (error) {
        alert('Failed to unenroll');
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          className="w-16 h-16 border-4 border-accent-pink border-t-transparent rounded-full"
        />
      </div>
    );
  }

  if (!classData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-white mb-4">Class not found</h2>
          <Link to="/classes" className="btn-primary">
            Back to Classes
          </Link>
        </div>
      </div>
    );
  }

  const isFull = classData.enrolledStudents?.length >= classData.capacity;

  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        {/* Back Button */}
        <Link to="/classes">
          <motion.button
            whileHover={{ x: -5 }}
            className="flex items-center text-gray-400 hover:text-accent-pink mb-8 transition-colors"
          >
            <span className="mr-2">←</span>
            Back to Classes
          </motion.button>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Hero Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card overflow-hidden"
            >
              <div className="relative h-64 bg-gradient-to-br from-primary via-accent-purple to-accent-pink">
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-9xl">
                    {classData.style === 'Ballet' ? '🩰' : 
                     classData.style === 'Hip Hop' ? '🎤' : 
                     classData.style === 'Contemporary' ? '💫' :
                     classData.style === 'Salsa' ? '🔥' :
                     classData.style === 'Jazz' ? '🎷' : '🪔'}
                  </span>
                </div>
              </div>
              <div className="p-8">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h1 className="text-4xl font-bold text-white mb-2">{classData.title}</h1>
                    <div className="flex items-center space-x-4 text-sm">
                      <span className="px-3 py-1 bg-primary/20 text-accent-pink rounded-full">
                        {classData.style}
                      </span>
                      <span className="px-3 py-1 bg-accent-gold/20 text-accent-gold rounded-full">
                        {classData.level}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    {classData.price === 0 ? (
                      <div className="text-3xl font-bold text-accent-gold">FREE</div>
                    ) : (
                      <>
                        <div className="text-3xl font-bold text-accent-pink">₹{classData.price}</div>
                        <div className="text-sm text-gray-400">per month</div>
                      </>
                    )}
                  </div>
                </div>
                <p className="text-gray-300 text-lg leading-relaxed">{classData.description}</p>
              </div>
            </motion.div>

            {/* Details Grid */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="grid grid-cols-2 gap-4"
            >
              <div className="glass-card p-6">
                <div className="flex items-center space-x-3 mb-2">
                  <span className="text-3xl">👨‍🏫</span>
                  <div>
                    <p className="text-sm text-gray-400">Instructor</p>
                    <p className="text-lg font-semibold text-white">{classData.instructor}</p>
                  </div>
                </div>
              </div>
              <div className="glass-card p-6">
                <div className="flex items-center space-x-3 mb-2">
                  <span className="text-3xl">⏰</span>
                  <div>
                    <p className="text-sm text-gray-400">Duration</p>
                    <p className="text-lg font-semibold text-white">{classData.duration} mins</p>
                  </div>
                </div>
              </div>
              <div className="glass-card p-6">
                <div className="flex items-center space-x-3 mb-2">
                  <span className="text-3xl">📅</span>
                  <div>
                    <p className="text-sm text-gray-400">Schedule</p>
                    <p className="text-lg font-semibold text-white">
                      {typeof classData.schedule === 'object' && classData.schedule?.dayOfWeek
                        ? `${classData.schedule.dayOfWeek} ${classData.schedule.startTime}-${classData.schedule.endTime}`
                        : classData.schedule || 'TBA'}
                    </p>
                  </div>
                </div>
              </div>
              <div className="glass-card p-6">
                <div className="flex items-center space-x-3 mb-2">
                  <span className="text-3xl">👥</span>
                  <div>
                    <p className="text-sm text-gray-400">Capacity</p>
                    <p className="text-lg font-semibold text-white">
                      {classData.enrolledStudents?.length || 0}/{classData.capacity}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="glass-card p-6 sticky top-24"
            >
              <h3 className="text-xl font-bold text-white mb-6">Enrollment</h3>

              {user ? (
                <>
                  {user.role === 'admin' ? (
                    <div className="text-center py-4">
                      <p className="text-gray-400 mb-4">Instructors cannot enroll in classes</p>
                      <Link to="/dashboard" className="btn-outline w-full">
                        Go to Dashboard
                      </Link>
                    </div>
                  ) : isEnrolled ? (
                    <div className="space-y-4">
                      <div className="bg-accent-pink/10 border border-accent-pink rounded-xl p-4 text-center">
                        <span className="text-2xl mb-2 block">✅</span>
                        <p className="text-accent-pink font-semibold">You are enrolled!</p>
                      </div>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={handleUnenroll}
                        className="w-full btn-outline"
                      >
                        Unenroll
                      </motion.button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {isFull ? (
                        <div className="bg-red-500/10 border border-red-500 rounded-xl p-4 text-center">
                          <p className="text-red-500 font-semibold">Class is full</p>
                        </div>
                      ) : (
                        <>
                          <motion.button
                            whileHover={{ scale: processing || enrolling ? 1 : 1.05 }}
                            whileTap={{ scale: processing || enrolling ? 1 : 0.95 }}
                            onClick={handleEnroll}
                            disabled={processing || enrolling}
                            className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {processing || enrolling ? (
                              <span className="flex items-center justify-center">
                                <svg className="animate-spin h-5 w-5 mr-2" viewBox="0 0 24 24">
                                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                </svg>
                                {classData.price === 0 ? 'Enrolling...' : 'Processing...'}
                              </span>
                            ) : (
                              classData.price === 0 ? 'Enroll Now (Free)' : `Pay ₹${classData.price} & Enroll`
                            )}
                          </motion.button>
                          {classData.price > 0 && (
                            <div className="text-xs text-gray-400 text-center">
                              <p>💳 UPI & Net Banking Available</p>
                              <p>Powered by Razorpay</p>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  )}
                </>
              ) : (
                <div className="space-y-4">
                  <p className="text-gray-400 text-center">Sign in to enroll in this class</p>
                  <Link to="/signin" className="block">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="w-full btn-primary"
                    >
                      Sign In
                    </motion.button>
                  </Link>
                  <Link to="/signup" className="block">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="w-full btn-outline"
                    >
                      Create Account
                    </motion.button>
                  </Link>
                </div>
              )}

              {/* Benefits */}
              <div className="mt-8 pt-8 border-t border-gray-800">
                <h4 className="font-semibold text-white mb-4">What's Included:</h4>
                <ul className="space-y-3 text-sm text-gray-400">
                  <li className="flex items-start">
                    <span className="mr-2">✨</span>
                    <span>Professional instruction</span>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">📹</span>
                    <span>Recorded sessions access</span>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">🏆</span>
                    <span>Certificate on completion</span>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">👥</span>
                    <span>Community support</span>
                  </li>
                </ul>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClassDetail;
