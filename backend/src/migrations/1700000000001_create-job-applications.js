exports.up = (pgm) => {
  pgm.createTable('job_applications', {
    id: 'id',
    user_id: {
      type: 'int',
      notNull: true,
      references: '"users"',
      onDelete: 'CASCADE',
    },
    company: { type: 'text', notNull: true },
    role: { type: 'text', notNull: true },
    status: {
      type: 'text',
      notNull: true,
      default: 'Applied',
    },
    notes: { type: 'text' },
    created_at: { type: 'timestamp', notNull: true, default: pgm.func('now()') },
  });

  // Add CHECK constraint for status enum-like values
  pgm.addConstraint('job_applications', 'status_check', {
    check: "status IN ('Applied', 'Interview', 'Offer', 'Rejected')",
  });

  // Indexes for search performance / filtering
  pgm.createIndex('job_applications', 'user_id');
  pgm.createIndex('job_applications', 'company');
  pgm.createIndex('job_applications', 'role');
  pgm.createIndex('job_applications', 'status');
  pgm.createIndex('job_applications', 'created_at');
};

exports.down = (pgm) => {
  pgm.dropTable('job_applications');
};
