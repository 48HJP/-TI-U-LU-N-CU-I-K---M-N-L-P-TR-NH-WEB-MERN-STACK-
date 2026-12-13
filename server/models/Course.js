const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Vui lòng nhập tên khóa học'],
      trim: true,
      maxlength: [150, 'Tên khóa học tối đa 150 ký tự'],
    },
    code: {
      type: String,
      required: [true, 'Vui lòng nhập mã lớp học'],
      unique: true,
      uppercase: true,
      trim: true,
      maxlength: [30, 'Mã lớp tối đa 30 ký tự'],
    },
    description: {
      type: String,
      required: [true, 'Vui lòng nhập mô tả khóa học'],
      trim: true,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Vui lòng chọn danh mục khóa học'],
    },
    teacher: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Khóa học phải gắn với giảng viên'],
    },
    semester: {
      type: String,
      trim: true,
      default: 'HK1 2026-2027',
    },
    schedule: {
      type: String,
      trim: true,
      default: 'Thứ 2 - Thứ 4 (18:00 - 20:00)',
    },
    status: {
      type: String,
      enum: {
        values: ['open', 'closed', 'archived'],
        message: 'Trạng thái khóa học không hợp lệ',
      },
      default: 'open',
    },
    coverColor: {
      type: String,
      enum: ['indigo', 'emerald', 'amber', 'rose', 'sky', 'violet'],
      default: 'indigo',
    },
    maxStudents: {
      type: Number,
      default: 60,
      min: [1, 'Sĩ số tối đa phải lớn hơn 0'],
      max: [500, 'Sĩ số tối đa không vượt quá 500'],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Course', courseSchema);
