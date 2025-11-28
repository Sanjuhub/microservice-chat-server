# Frontend Application Testing Guide

## Issues Fixed

### 1. Logout Issue When Typing Receiver ID
**Problem**: Typing in the "Enter Receiver ID" field was triggering API calls on every keystroke, which could cause 401 errors and log the user out.

**Solution**:
- Removed automatic API calls on `receiverId` change
- Only load conversation when user clicks "Load Conversation" button
- Modified API interceptor to not logout on message API 401 errors (only on auth API errors)
- Added proper error handling that doesn't trigger logout

### 2. Auto-refresh Logic
**Improvement**: Auto-refresh now only starts after a conversation is successfully loaded, preventing unnecessary API calls.

## End-to-End Testing Checklist

### Prerequisites
1. ✅ Backend services running:
   - Gateway: `http://localhost:8080`
   - User Service: `http://localhost:8081`
   - Chat Service: `http://localhost:8082`
   - Notification Service: `http://localhost:8083`
2. ✅ MongoDB running and connected
3. ✅ RabbitMQ running (for notifications)

### Test Scenarios

#### 1. User Registration
- [ ] Navigate to `/register`
- [ ] Enter name, email, and password (min 8 characters)
- [ ] Submit registration
- [ ] Verify redirect to chat page
- [ ] Verify user is logged in

#### 2. User Login
- [ ] Navigate to `/login`
- [ ] Enter registered email and password
- [ ] Submit login
- [ ] Verify redirect to chat page
- [ ] Verify user info displayed in header

#### 3. Typing Receiver ID (Fixed Issue)
- [ ] While logged in, type in "Enter Receiver ID" field
- [ ] Verify user is NOT logged out
- [ ] Verify no API calls are made while typing
- [ ] Verify input field works normally

#### 4. Loading Conversation
- [ ] Enter a valid receiver ID (another user's ID)
- [ ] Click "Load Conversation" button
- [ ] Verify loading state shows
- [ ] Verify messages load (or empty state if no messages)
- [ ] Verify no logout occurs

#### 5. Sending Messages
- [ ] With conversation loaded, type a message
- [ ] Click "Send" button
- [ ] Verify message appears in chat
- [ ] Verify message is sent to backend
- [ ] Verify conversation refreshes after sending

#### 6. Message Auto-Refresh
- [ ] Load a conversation
- [ ] Wait 3 seconds
- [ ] Verify messages auto-refresh
- [ ] Send a message from another user (via API or another session)
- [ ] Verify new message appears within 3 seconds

#### 7. Error Handling
- [ ] Try to load conversation with invalid receiver ID
- [ ] Verify error message displays
- [ ] Verify user is NOT logged out
- [ ] Verify existing messages remain visible

#### 8. Protected Routes
- [ ] Logout
- [ ] Try to access `/chat` directly
- [ ] Verify redirect to `/login`
- [ ] Login again
- [ ] Verify access to `/chat`

#### 9. Token Management
- [ ] Login successfully
- [ ] Verify token stored in localStorage
- [ ] Refresh page
- [ ] Verify user remains logged in
- [ ] Logout
- [ ] Verify token removed from localStorage

#### 10. Multiple Users Chat
- [ ] Register/Login as User A
- [ ] Get User A's ID (from token or backend)
- [ ] Register/Login as User B in another browser/incognito
- [ ] User B: Enter User A's ID and load conversation
- [ ] User B: Send a message
- [ ] User A: Enter User B's ID and load conversation
- [ ] User A: Verify message from User B appears
- [ ] User A: Send a reply
- [ ] User B: Verify reply appears (auto-refresh)

## Running Tests

### Start Frontend
```bash
cd frontend
npm run dev
```

### Manual Testing
1. Open browser to `http://localhost:3201`
2. Follow test scenarios above
3. Check browser console for errors
4. Check network tab for API calls

### Build Test
```bash
npm run build
```
Verify build succeeds without errors.

## Known Behaviors

1. **Receiver ID Format**: Must be a valid MongoDB ObjectId string (24 hex characters)
2. **Auto-refresh**: Only starts after successful conversation load
3. **Error Messages**: Displayed but don't trigger logout for message API errors
4. **Token Expiration**: JWT tokens expire after 1 day (backend setting)

## Troubleshooting

### Issue: Still getting logged out
- Check browser console for errors
- Verify backend services are running
- Check network tab for 401 responses
- Verify token is being sent in Authorization header

### Issue: Messages not loading
- Verify receiver ID is valid
- Check backend chat service is running
- Verify user is authenticated (check token in localStorage)
- Check browser console for API errors

### Issue: Auto-refresh not working
- Verify conversation was successfully loaded first
- Check browser console for errors
- Verify receiver ID is still set

