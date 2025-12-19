import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import API from '../api/axios';

const ClassManagement = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [classData, setClassData] = useState(null);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [tab, setTab] = useState('attendance'); // 'attendance' or 'history'

  useEffect(() => {
    fetchClassDetails();
  }, [id]);

  useEffect(() => {
    if (tab === 'attendance') {
      fetchTodayAttendance();
    }
  }, [selectedDate, tab]);

  const fetchClassDetails = async () => {
    try {
      const { data } = await API.get(`/classes/${id}`);
      setClassData(data.data);
    } catch (error) {
      console.error('Error fetching class:', error);
      alert('Failed to load class details');
    } finally {
      setLoading(false);
    }
  };

  const fetchTodayAttendance = async () => {
    try {
      const { data } = await API.get(`/attendance/class/${id}/today`);
      setStudents(data.data);
    } catch (error) {
      console.error('Error fetching attendance:', error);
      if (error.response?.status === 403) {
        alert('You are not authorized to manage this class');
        navigate('/dashboard');
      }
    }
  };

  const handleAttendanceChange = (studentId, status) => {
    setStudents(students.map(student =>
      student.studentId === studentId ? { ...student, status } : student
    ));
  };

  const handleNotesChange = (studentId, notes) => {
    setStudents(students.map(student =>
      student.studentId === studentId ? { ...student, notes } : student
    ));
  };

  const handleSaveAttendance = async (studentId) => {
    const student = students.find(s => s.studentId === studentId);
    setSaving(true);
    try {
      await API.post('/attendance/mark', {
        classId: id,
        studentId,
        status: student.status,
        notes: student.notes
      });
      alert('Attendance saved successfully');
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to save attendance');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveAll = async () => {
    setSaving(true);
    try {
      await Promise.all(
        students.map(student =>
          API.post('/attendance/mark', {
            classId: id,
            studentId: student.studentId,
            status: student.status,
            notes: student.notes
          })
        )
      );
      alert('All attendance records saved successfully');
      fetchTodayAttendance();
    } catch (error) {
      alert('Failed to save some attendance records');
    } finally {
      setSaving(false);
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
          <Link to="/dashboard" className="btn-primary">
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const scheduleText = typeof classData.schedule === 'object' && classData.schedule?.dayOfWeek
    ? `${classData.schedule.dayOfWeek} ${classData.schedule.startTime}-${classData.schedule.endTime}`
    : classData.schedule || 'TBA';

  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Back Button */}
        <Link to="/dashboard">
          <motion.button
            whileHover={{ x: -5 }}
            className="flex items-center text-gray-400 hover:text-accent-pink mb-8 transition-colors"
          >
            <span className="mr-2">←</span>
            Back to Dashboard
          </motion.button>
        </Link>

        {/* Class Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-8 mb-8"
        >
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-4xl font-bold text-white mb-4">{classData.title}</h1>
              <div className="space-y-2 text-gray-400">
                <div className="flex items-center space-x-4">
                  <span>👨‍🏫 {classData.instructor}</span>
                  <span>📅 {scheduleText}</span>
                  <span>⏰ {classData.duration} mins</span>
                </div>
                <div className="flex items-center space-x-4">
                  <span className="px-3 py-1 bg-accent-purple/20 text-accent-purple rounded-full text-sm">
                    {classData.style}
                  </span>
                  <span className="px-3 py-1 bg-accent-gold/20 text-accent-gold rounded-full text-sm">
                    {classData.level}
                  </span>
                </div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-5xl mb-2">
                {classData.style === 'Ballet' ? '🩰' : 
                 classData.style === 'Hip Hop' ? '🎤' : 
                 classData.style === 'Contemporary' ? '💫' :
                 classData.style === 'Salsa' ? '🔥' :
                 classData.style === 'Jazz' ? '🎷' : '🪔'}
              </div>
              <p className="text-gray-400">
                <span className="text-white font-bold">{students.length}</span> Students
              </p>
            </div>
          </div>
        </motion.div>

        {/* Tabs */}
        <div className="flex space-x-4 mb-8">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setTab('attendance')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all ${
              tab === 'attendance'
                ? 'bg-accent-pink text-white'
                : 'bg-dark-lighter text-gray-400 hover:text-white'
            }`}
          >
            Mark Attendance
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setTab('history')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all ${
              tab === 'history'
                ? 'bg-accent-pink text-white'
                : 'bg-dark-lighter text-gray-400 hover:text-white'
            }`}
          >
            Attendance History
          </motion.button>
        </div>

        {/* Attendance Tab */}
        {tab === 'attendance' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            {/* Date Selector */}
            <div className="glass-card p-6">
              <label className="block text-sm font-medium text-gray-300 mb-3">
                Select Date
              </label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="px-4 py-2 rounded-lg bg-dark-lighter border border-accent-purple text-white"
              />
            </div>

            {/* Students Table */}
            <div className="glass-card overflow-hidden">
              {students.length === 0 ? (
                <div className="p-12 text-center">
                  <p className="text-gray-400 text-lg">No students enrolled in this class</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-dark-lighter">
                      <tr>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
                          Student Name
                        </th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
                          Email
                        </th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
                          Status
                        </th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
                          Notes
                        </th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
                          Action
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-800">
                      {students.map((student, index) => (
                        <motion.tr
                          key={student.studentId}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.05 }}
                          className="hover:bg-dark-lighter/50 transition-colors"
                        >
                          <td className="px-6 py-4">
                            <div className="font-semibold text-white">{student.name}</div>
                          </td>
                          <td className="px-6 py-4 text-gray-400 text-sm">{student.email}</td>
                          <td className="px-6 py-4">
                            <select
                              value={student.status}
                              onChange={(e) => handleAttendanceChange(student.studentId, e.target.value)}
                              className={`px-3 py-2 rounded-lg border text-sm font-medium cursor-pointer transition-all ${
                                student.status === 'present'
                                  ? 'bg-green-500/20 border-green-500 text-green-400'
                                  : student.status === 'absent'
                                  ? 'bg-red-500/20 border-red-500 text-red-400'
                                  : 'bg-yellow-500/20 border-yellow-500 text-yellow-400'
                              }`}
                            >
                              <option value="present">Present</option>
                              <option value="absent">Absent</option>
                              <option value="excused">Excused</option>
                            </select>
                          </td>
                          <td className="px-6 py-4">
                            <input
                              type="text"
                              placeholder="Add notes..."
                              value={student.notes}
                              onChange={(e) => handleNotesChange(student.studentId, e.target.value)}
                              className="px-3 py-2 rounded-lg bg-dark-lighter border border-accent-purple text-white text-sm w-full focus:border-accent-pink outline-none transition-colors"
                            />
                          </td>
                          <td className="px-6 py-4">
                            <motion.button
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={() => handleSaveAttendance(student.studentId)}
                              disabled={saving}
                              className="px-4 py-2 bg-accent-pink hover:bg-accent-pink/80 text-white rounded-lg font-medium text-sm disabled:opacity-50 transition-colors"
                            >
                              {saving ? 'Saving...' : 'Save'}
                            </motion.button>
                          </td>
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Save All Button */}
            {students.length > 0 && (
              <div className="flex justify-end">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleSaveAll}
                  disabled={saving}
                  className="px-8 py-3 bg-accent-gold hover:bg-accent-gold/80 text-dark rounded-lg font-bold disabled:opacity-50 transition-colors"
                >
                  {saving ? 'Saving All...' : 'Save All Attendance'}
                </motion.button>
              </div>
            )}
          </motion.div>
        )}

        {/* History Tab */}
        {tab === 'history' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="glass-card p-8"
          >
            <h3 className="text-xl font-bold text-white mb-6">Attendance History</h3>
            <p className="text-gray-400">
              This section would show historical attendance records for all students in this class.
            </p>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default ClassManagement;
