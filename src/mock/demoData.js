export const DEMO_PASSWORD = 'demo-pass-123'

export const demoFaculty = {
  id: 'faculty-demo',
  name: 'Demo Faculty',
  email: 'faculty@example.invalid',
  password: DEMO_PASSWORD,
  role: 'faculty',
}

export const demoStudents = Array.from({ length: 10 }, (_, index) => {
  const sequence = String(index + 1).padStart(2, '0')
  return {
    id: `student-${sequence}`,
    name: `Demo Student ${sequence}`,
    email: `student${sequence}@example.invalid`,
    password: DEMO_PASSWORD,
    role: 'student',
    rollNumber: `DEMO-ROLL-${sequence}`,
  }
})

const now = Date.now()
const upcomingStart = new Date()
upcomingStart.setDate(upcomingStart.getDate() + 1)
upcomingStart.setHours(10, 0, 0, 0)

export const demoEvents = [
  {
    id: 'evt-campus-design-lab',
    title: 'Campus Design Lab: Better Shared Spaces',
    venue: 'Innovation Hall · Studio 2',
    description: 'A practical workshop exploring thoughtful, accessible campus spaces through quick design exercises.',
    category: 'Workshop',
    startTime: upcomingStart.toISOString(),
    endTime: new Date(upcomingStart.getTime() + 2 * 60 * 60 * 1000).toISOString(),
    capacity: 80,
    registeredCount: demoStudents.length,
    checkedInCount: 0,
  },
  {
    id: 'evt-open-lab-showcase',
    title: 'Open Lab Showcase: Ideas in Motion',
    venue: 'Student Commons · Atrium',
    description: 'Explore student-built prototypes, meet their makers, and see a live showcase of campus projects.',
    category: 'Showcase',
    startTime: new Date(now - 45 * 60 * 1000).toISOString(),
    endTime: new Date(now + 75 * 60 * 1000).toISOString(),
    capacity: 120,
    registeredCount: demoStudents.length,
    checkedInCount: 6,
  },
  {
    id: 'evt-sustainable-campus-forum',
    title: 'Sustainable Campus Forum',
    venue: 'Learning Center · Room 204',
    description: 'A campus conversation about practical ways to make shared spaces more sustainable.',
    category: 'Campus forum',
    startTime: new Date(now - 4 * 60 * 60 * 1000).toISOString(),
    endTime: new Date(now - 2 * 60 * 60 * 1000).toISOString(),
    capacity: 100,
    registeredCount: demoStudents.length,
    checkedInCount: 9,
  },
]
