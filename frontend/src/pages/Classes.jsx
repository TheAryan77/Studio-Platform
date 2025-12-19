import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import API from '../api/axios';

const Classes = () => {
  const [classes, setClasses] = useState([]);
  const [filteredClasses, setFilteredClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    style: '',
    level: '',
    search: '',
  });

  useEffect(() => {
    fetchClasses();
  }, []);

  useEffect(() => {
    filterClasses();
  }, [filters, classes]);

  const fetchClasses = async () => {
    try {
      const { data } = await API.get('/classes');
      setClasses(data.data || []);
      setFilteredClasses(data.data || []);
    } catch (error) {
      console.error('Error fetching classes:', error);
      setClasses([]);
      setFilteredClasses([]);
    } finally {
      setLoading(false);
    }
  };

  const filterClasses = () => {
    let result = [...classes];

    if (filters.style) {
      result = result.filter((cls) => cls.style === filters.style);
    }
    if (filters.level) {
      result = result.filter((cls) => cls.level === filters.level);
    }
    if (filters.search) {
      result = result.filter(
        (cls) =>
          cls.title.toLowerCase().includes(filters.search.toLowerCase()) ||
          cls.instructor.toLowerCase().includes(filters.search.toLowerCase())
      );
    }

    setFilteredClasses(result);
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

  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-5xl font-bold gradient-text mb-4">Explore Classes</h1>
          <p className="text-gray-400 text-lg">Find the perfect class to match your style and skill level</p>
        </motion.div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card p-6 mb-8"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Search</label>
              <input
                type="text"
                placeholder="Search classes..."
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Dance Style</label>
              <select
                value={filters.style}
                onChange={(e) => setFilters({ ...filters, style: e.target.value })}
                className="input-field"
              >
                <option value="">All Styles</option>
                <option value="Ballet">Ballet</option>
                <option value="Hip Hop">Hip Hop</option>
                <option value="Contemporary">Contemporary</option>
                <option value="Salsa">Salsa</option>
                <option value="Jazz">Jazz</option>
                <option value="Bollywood">Bollywood</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Skill Level</label>
              <select
                value={filters.level}
                onChange={(e) => setFilters({ ...filters, level: e.target.value })}
                className="input-field"
              >
                <option value="">All Levels</option>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
          </div>
        </motion.div>

        {/* Results Count */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="mb-6"
        >
          <p className="text-gray-400">
            Showing <span className="text-accent-pink font-semibold">{filteredClasses.length}</span> classes
          </p>
        </motion.div>

        {/* Classes Grid */}
        {filteredClasses.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="glass-card p-12 text-center"
          >
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-2xl font-bold text-white mb-2">No Classes Found</h3>
            <p className="text-gray-400">Try adjusting your filters</p>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredClasses.map((cls, index) => (
              <motion.div
                key={cls._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                whileHover={{ y: -8, scale: 1.02 }}
                className="glass-card overflow-hidden group"
              >
                {/* Card Header */}
                <div className="relative h-48 bg-gradient-to-br from-primary to-accent-pink overflow-hidden">
                  <motion.div
                    className="absolute inset-0 bg-black/40 flex items-center justify-center"
                    whileHover={{ scale: 1.1 }}
                    transition={{ duration: 0.3 }}
                  >
                    <span className="text-8xl">
                      {cls.style === 'Ballet' ? '🩰' : 
                       cls.style === 'Hip Hop' ? '🎤' : 
                       cls.style === 'Contemporary' ? '💫' :
                       cls.style === 'Salsa' ? '🔥' :
                       cls.style === 'Jazz' ? '🎷' : '🪔'}
                    </span>
                  </motion.div>
                  <div className="absolute top-4 right-4">
                    <span className="px-3 py-1 bg-dark/80 backdrop-blur-sm rounded-full text-xs font-semibold text-accent-gold">
                      {cls.level}
                    </span>
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-6">
                  <div className="mb-4">
                    <h3 className="text-xl font-bold text-white group-hover:text-accent-pink transition-colors mb-2">
                      {cls.title}
                    </h3>
                    <p className="text-gray-400 text-sm line-clamp-2">{cls.description}</p>
                  </div>

                  <div className="space-y-2 text-sm text-gray-400 mb-4">
                    <div className="flex items-center">
                      <span className="mr-2">👨‍🏫</span>
                      <span>{cls.instructor}</span>
                    </div>
                    <div className="flex items-center">
                      <span className="mr-2">📅</span>
                      <span>
                        {typeof cls.schedule === 'object' && cls.schedule?.dayOfWeek
                          ? `${cls.schedule.dayOfWeek} ${cls.schedule.startTime}-${cls.schedule.endTime}`
                          : cls.schedule || 'TBA'}
                      </span>
                    </div>
                    <div className="flex items-center">
                      <span className="mr-2">⏰</span>
                      <span>{cls.duration} minutes</span>
                    </div>
                    <div className="flex items-center">
                      <span className="mr-2">👥</span>
                      <span>{cls.enrolledStudents?.length || 0}/{cls.capacity} enrolled</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-gray-800">
                    <div>
                      {cls.price === 0 ? (
                        <span className="text-accent-gold font-bold text-xl">FREE</span>
                      ) : (
                        <span className="text-accent-pink font-bold text-xl">₹{cls.price}</span>
                      )}
                    </div>
                    <Link to={`/classes/${cls._id}`}>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="btn-primary"
                      >
                        View Details
                      </motion.button>
                    </Link>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Classes;
