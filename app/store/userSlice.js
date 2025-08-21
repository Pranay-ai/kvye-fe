import { createSlice } from '@reduxjs/toolkit'; 

const initialState = {
    user : null,
    isAuthenticated: false
}


const userSlice = createSlice({
    name: 'user',
    initialState,
    reducers: {
        setUser: (state, action) => {
            state.user = action.payload;
            state.isAuthenticated = !!action.payload; // true if user is not null
        }
    }
});

export const { setUser } = userSlice.actions;
export default userSlice.reducer;

