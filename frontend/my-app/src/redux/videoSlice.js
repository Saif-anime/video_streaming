import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import API from './api';

// Homepage ke liye saari videos
export const fetchAllVideos = createAsyncThunk('video/fetchAll', async (_, { rejectWithValue }) => {
  try {
    const res = await API.get('/videos');
    return res.data.videos;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch videos');
  }
});

// Single video + comments
export const fetchSingleVideo = createAsyncThunk('video/fetchSingle', async (id, { rejectWithValue }) => {
  try {
    const res = await API.get(`/videos/${id}`);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Video not found');
  }
});

// Upload Video (FormData)
export const uploadVideo = createAsyncThunk('video/upload', async (formData, { rejectWithValue }) => {
  try {
    const res = await API.post('/videos/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data.video;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Upload failed');
  }
});

// Like / Unlike
export const toggleLike = createAsyncThunk('video/like', async (id) => {
  const res = await API.post(`/videos/${id}/like`);
  return res.data;
});

// Comment Add
export const postComment = createAsyncThunk('video/comment', async ({ id, text }) => {
  const res = await API.post(`/videos/${id}/comment`, { text });
  return res.data.comment;
});

// User Playlists Fetch
export const fetchPlaylists = createAsyncThunk('video/playlists', async () => {
  const res = await API.get('/videos/playlist/my-playlists');
  return res.data.playlists;
});

// Create Playlist
export const createPlaylist = createAsyncThunk('video/createPlaylist', async (data) => {
  const res = await API.post('/videos/playlist/create', data);
  return res.data.playlist;
});

const videoSlice = createSlice({
  name: 'video',
  initialState: {
    videos: [],
    currentVideo: null,
    comments: [],
    playlists: [],
    loading: false,
    uploading: false,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAllVideos.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchAllVideos.fulfilled, (state, action) => {
        state.loading = false;
        state.videos = action.payload;
      })
      .addCase(fetchAllVideos.rejected, (state) => {
        state.loading = false;
      })
      .addCase(fetchSingleVideo.fulfilled, (state, action) => {
        state.currentVideo = action.payload.video;
        state.comments = action.payload.comments;
      })
      .addCase(uploadVideo.pending, (state) => {
        state.uploading = true;
      })
      .addCase(uploadVideo.fulfilled, (state, action) => {
        state.uploading = false;
        state.videos.unshift(action.payload);
      })
      .addCase(uploadVideo.rejected, (state) => {
        state.uploading = false;
      })
      .addCase(postComment.fulfilled, (state, action) => {
        state.comments.unshift(action.payload);
      })
      .addCase(fetchPlaylists.fulfilled, (state, action) => {
        state.playlists = action.payload;
      })
      .addCase(createPlaylist.fulfilled, (state, action) => {
        state.playlists.push(action.payload);
      });
  },
});

export default videoSlice.reducer;
