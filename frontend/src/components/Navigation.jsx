// frontend/src/components/Navigation.jsx - إضافة رابط Temporal DNA
import React from 'react';
import { Link } from 'react-router-dom';

const Navigation = () => {
  return (
    <nav>
      {/* الروابط الحالية */}
      <Link to="/temporal-dna" className="text-slate-400 hover:text-white transition">
        Temporal DNA
      </Link>
      {/* باقي الروابط */}
    </nav>
  );
};
