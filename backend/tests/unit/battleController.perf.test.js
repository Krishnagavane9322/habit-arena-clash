const mongoose = require('mongoose');
const { getBattles } = require('../../src/controllers/battleController');
const Battle = require('../../src/models/Battle');
const Participant = require('../../src/models/Participant');
const User = require('../../src/models/User');

// Mock request/response/next
const mockRequest = (user) => ({
    user,
    query: {}
});

const mockNext = jest.fn();

describe('Battle Controller Performance Optimization', () => {
    let user;
    let battles = [];

    beforeEach(async () => {
        // Create a test user
        user = await User.create({
            name: 'Test User',
            username: 'testuser',
            email: 'test@example.com',
            password: 'password123'
        });

        // Create 10 battles
        const battlePromises = [];
        const now = new Date();
        for (let i = 0; i < 10; i++) {
            battlePromises.push(Battle.create({
                name: `Battle ${i}`,
                category: 'habit',
                creator: user._id,
                startDate: new Date(now.getTime() - 86400000), // Yesterday
                endDate: new Date(now.getTime() + 86400000),   // Tomorrow
                status: 'active'
            }));
        }
        battles = await Promise.all(battlePromises);

        // Add participants:
        // Battle 0: 0 participants
        // Battle 1: 1 participant
        // ...
        // Battle 9: 9 participants
        const participantPromises = [];
        for (let i = 0; i < 10; i++) {
            for (let j = 0; j < i; j++) {
                participantPromises.push(Participant.create({
                    user: new mongoose.Types.ObjectId(),
                    battle: battles[i]._id,
                    isActive: true
                }));
            }
            // Add one inactive participant to Battle i
            participantPromises.push(Participant.create({
                user: new mongoose.Types.ObjectId(),
                battle: battles[i]._id,
                isActive: false
            }));
        }
        await Promise.all(participantPromises);
    });

    it('should correctly count participants for all battles using optimized query', async () => {
        const req = mockRequest({ id: user._id });
        const res = {};
        const jsonPromise = new Promise(resolve => {
            res.json = jest.fn().mockImplementation((data) => {
                resolve(data);
                return res;
            });
            res.status = jest.fn().mockReturnValue(res);
        });

        getBattles(req, res, mockNext);

        const returnedBattles = await jsonPromise;

        expect(returnedBattles).toHaveLength(10);

        const battleMap = returnedBattles.reduce((acc, b) => {
            acc[b._id.toString()] = b;
            return acc;
        }, {});

        for (let i = 0; i < 10; i++) {
            const battleId = battles[i]._id.toString();
            const returnedBattle = battleMap[battleId];

            // Should have i active participants (we added i active and 1 inactive)
            expect(returnedBattle.currentParticipants).toBe(i);
            expect(returnedBattle.status).toBe('active');
        }
    });

    it('should work efficiently for public view (no user logged in)', async () => {
        const req = mockRequest(undefined); // No user
        const res = {};
        const jsonPromise = new Promise(resolve => {
            res.json = jest.fn().mockImplementation((data) => {
                resolve(data);
                return res;
            });
            res.status = jest.fn().mockReturnValue(res);
        });

        getBattles(req, res, mockNext);

        const returnedBattles = await jsonPromise;

        // All 10 battles are public by default
        expect(returnedBattles.length).toBeGreaterThan(0);

        // Verify one of them
        const battleWith9 = returnedBattles.find(b => b._id.toString() === battles[9]._id.toString());
        expect(battleWith9.currentParticipants).toBe(9);
    });
});
