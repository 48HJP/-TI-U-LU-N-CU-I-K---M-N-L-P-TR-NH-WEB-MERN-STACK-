import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import api, { extractErrorMessage } from '../services/api';

export const fetchCategories = createAsyncThunk(
  'courses/fetchCategories',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/courses/categories');
      return data.data;
    } catch (error) {
      return rejectWithValue(extractErrorMessage(error));
    }
  }
);

export const fetchCourses = createAsyncThunk(
  'courses/fetchAll',
  async (params = {}, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/courses', { params });
      return data.data;
    } catch (error) {
      return rejectWithValue(extractErrorMessage(error));
    }
  }
);

export const fetchTeachingCourses = createAsyncThunk(
  'courses/fetchTeaching',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/courses/teaching');
      return data.data;
    } catch (error) {
      return rejectWithValue(extractErrorMessage(error));
    }
  }
);

export const fetchCourseDetail = createAsyncThunk(
  'courses/fetchDetail',
  async (courseId, { rejectWithValue }) => {
    try {
      const { data } = await api.get(`/courses/${courseId}`);
      return data.data;
    } catch (error) {
      return rejectWithValue(extractErrorMessage(error));
    }
  }
);

export const fetchCourseMaterials = createAsyncThunk(
  'courses/fetchMaterials',
  async (courseId, { rejectWithValue }) => {
    try {
      const { data } = await api.get(`/courses/${courseId}/materials`);
      return data.data;
    } catch (error) {
      return rejectWithValue(extractErrorMessage(error));
    }
  }
);

export const fetchCourseAssignments = createAsyncThunk(
  'courses/fetchAssignments',
  async (courseId, { rejectWithValue }) => {
    try {
      const { data } = await api.get(`/courses/${courseId}/assignments`);
      return data.data;
    } catch (error) {
      return rejectWithValue(extractErrorMessage(error));
    }
  }
);

export const fetchCourseStudents = createAsyncThunk(
  'courses/fetchStudents',
  async (courseId, { rejectWithValue }) => {
    try {
      const { data } = await api.get(`/courses/${courseId}/students`);
      return data.data;
    } catch (error) {
      return rejectWithValue(extractErrorMessage(error));
    }
  }
);

export const fetchMyEnrollments = createAsyncThunk(
  'courses/fetchMyEnrollments',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/enrollments/my');
      return data.data;
    } catch (error) {
      return rejectWithValue(extractErrorMessage(error));
    }
  }
);

export const fetchMyGrades = createAsyncThunk(
  'courses/fetchMyGrades',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/submissions/my');
      return data.data;
    } catch (error) {
      return rejectWithValue(extractErrorMessage(error));
    }
  }
);

const courseSlice = createSlice({
  name: 'courses',
  initialState: {
    categories: [],
    courses: [],
    teachingCourses: [],
    myEnrollments: [],
    myGrades: [],
    currentCourse: null,
    materials: [],
    assignments: [],
    courseStudents: [],
    loading: false,
    detailLoading: false,
    error: null,
  },
  reducers: {
    clearCurrentCourse(state) {
      state.currentCourse = null;
      state.materials = [];
      state.assignments = [];
      state.courseStudents = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.categories = action.payload;
      })
      .addCase(fetchCourses.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCourses.fulfilled, (state, action) => {
        state.loading = false;
        state.courses = action.payload;
      })
      .addCase(fetchCourses.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchTeachingCourses.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchTeachingCourses.fulfilled, (state, action) => {
        state.loading = false;
        state.teachingCourses = action.payload;
      })
      .addCase(fetchTeachingCourses.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchCourseDetail.pending, (state) => {
        state.detailLoading = true;
        state.error = null;
      })
      .addCase(fetchCourseDetail.fulfilled, (state, action) => {
        state.detailLoading = false;
        state.currentCourse = action.payload;
      })
      .addCase(fetchCourseDetail.rejected, (state, action) => {
        state.detailLoading = false;
        state.error = action.payload;
      })
      .addCase(fetchCourseMaterials.fulfilled, (state, action) => {
        state.materials = action.payload;
      })
      .addCase(fetchCourseAssignments.fulfilled, (state, action) => {
        state.assignments = action.payload;
      })
      .addCase(fetchCourseStudents.fulfilled, (state, action) => {
        state.courseStudents = action.payload;
      })
      .addCase(fetchMyEnrollments.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchMyEnrollments.fulfilled, (state, action) => {
        state.loading = false;
        state.myEnrollments = action.payload;
      })
      .addCase(fetchMyEnrollments.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchMyGrades.fulfilled, (state, action) => {
        state.myGrades = action.payload;
      });
  },
});

export const { clearCurrentCourse } = courseSlice.actions;
export default courseSlice.reducer;
