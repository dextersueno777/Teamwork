import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { toast } from '../ui/toaster';
import { Lock, CheckCircle2 } from 'lucide-react';

const standards = [1, 2, 3, 4, 5];

const colors = [
  'from-pink-500 to-yellow-500',
  'from-purple-500 to-blue-500',
  'from-green-400 to-emerald-600',
  'from-yellow-400 to-orange-500',
  'from-blue-500 to-cyan-500',
  'from-red-500 to-pink-500',
];

const SelectStandardPage: React.FC = () => {
  const { currentUser, updateUserProfile } = useAuth();
  const navigate = useNavigate();
  const selectedClass = currentUser?.grade ?? currentUser?.standard;
  const hasFixedClass = typeof selectedClass === 'number';

  const handleSelect = async (standard: number) => {
    if (hasFixedClass && standard !== selectedClass) {
      toast.error(`Class ${standard} is locked. Your class is ${selectedClass}.`);
      return;
    }

    if (hasFixedClass && standard === selectedClass) {
      toast.success(`Continuing with Class ${selectedClass}`);
      navigate('/main');
      return;
    }

    try {
      await updateUserProfile({
        standard,
        grade: standard,
        unlockedGrades: []
      });
      toast.success(`Class ${standard} selected!`);
      navigate('/main');
    } catch (error) {
      toast.error('Failed to save standard. Please try again.');
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 p-4">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20 max-w-lg w-full text-center"
      >
        <h1 className="text-3xl font-bold text-white mb-4">Select Your Class</h1>
        <p className="text-lg text-gray-300 mb-8">
          {hasFixedClass
            ? `You are enrolled in Class ${selectedClass}. Other classes are locked.`
            : 'Choose your current class to personalize your learning journey!'}
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {standards.map((std, idx) => (
            <button
              key={std}
              onClick={() => handleSelect(std)}
              disabled={hasFixedClass && std !== selectedClass}
              className={`py-6 rounded-xl text-2xl font-bold text-white shadow-lg bg-gradient-to-r ${colors[idx % colors.length]} transition-transform duration-200 ${
                hasFixedClass && std !== selectedClass
                  ? 'opacity-60 cursor-not-allowed'
                  : 'hover:scale-105'
              }`}
            >
              <div className="flex items-center justify-center gap-2">
                <span>Class {std}</span>
                {hasFixedClass && std !== selectedClass && <Lock className="w-5 h-5" />}
                {hasFixedClass && std === selectedClass && <CheckCircle2 className="w-5 h-5" />}
              </div>
              {hasFixedClass && std !== selectedClass && (
                <div className="text-xs font-medium mt-2">Locked</div>
              )}
              {hasFixedClass && std === selectedClass && (
                <div className="text-xs font-medium mt-2">Your Class</div>
              )}
            </button>
          ))}
        </div>

        {hasFixedClass && (
          <button
            onClick={() => navigate('/main')}
            className="mt-6 w-full py-3 rounded-lg bg-white/20 text-white font-semibold hover:bg-white/30 transition-colors"
          >
            Continue to Dashboard
          </button>
        )}
      </motion.div>
    </div>
  );
};

export default SelectStandardPage; 