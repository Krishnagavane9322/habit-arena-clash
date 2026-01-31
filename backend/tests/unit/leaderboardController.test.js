const mongoose = require('mongoose');
const User = require('../../src/models/User');
const { getLeaderboard } = require('../../src/controllers/leaderboardController');

// Mocks are handled by setup.js for Redis/Cache

describe('Leaderboard Controller', () => {
    let req, res;

    beforeEach(() => {
        req = { query: {} };
        res = {
            json: jest.fn(),
            status: jest.fn().mockReturnThis(),
        };
        jest.clearAllMocks();
    });

    describe('getLeaderboard', () => {
        it('should return leaderboard using aggregation for performance', async () => {
            // Setup users
            const user1 = await User.create({
                name: 'User One',
                username: 'userone',
                email: 'one@example.com',
                password: 'password123',
                xp: 100,
                dsaSolved: Array(50).fill({ problemId: 'p1', solvedAt: new Date() })
            });

            const user2 = await User.create({
                name: 'User Two',
                username: 'usertwo',
                email: 'two@example.com',
                password: 'password123',
                xp: 200,
                dsaSolved: [] // 0 solved
            });

            // Spy on User methods
            const findSpy = jest.spyOn(User, 'find');
            const aggregateSpy = jest.spyOn(User, 'aggregate');

            const next = jest.fn();

            // Create a promise to wait for res.json
            let resolveJson;
            const jsonPromise = new Promise(resolve => { resolveJson = resolve; });
            res.json.mockImplementation((data) => {
                resolveJson(data);
                return res;
            });

            // Call controller (it returns undefined, so we don't await the result of the call itself,
            // but we wait for the side effect)
            getLeaderboard(req, res, next);

            // Wait for res.json to be called
            await jsonPromise;

            if (next.mock.calls.length > 0) {
                console.error('Controller error:', next.mock.calls[0][0]);
            }

            // Expect aggregation to be used
            expect(aggregateSpy).toHaveBeenCalled();

            // Verify find is NOT used (this ensures we are not fetching the heavy docs)
            expect(findSpy).not.toHaveBeenCalled();

            // Verify response
            expect(res.json).toHaveBeenCalled();
            const response = res.json.mock.calls[0][0];
            const leaderboard = response.leaderboard;

            expect(leaderboard).toHaveLength(2);

            // User 2 should be first (more XP)
            expect(leaderboard[0].username).toBe('usertwo');
            expect(leaderboard[0].problemsSolved).toBe(0);

            // User 1 should be second
            expect(leaderboard[1].username).toBe('userone');
            expect(leaderboard[1].problemsSolved).toBe(50);

            // Cleanup spies
            findSpy.mockRestore();
            aggregateSpy.mockRestore();
        });
    });
});
