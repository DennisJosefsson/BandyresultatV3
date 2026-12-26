export type Role = 'admin' | 'user' | 'signedOut'

const sessions = {
  admin: { userId: 'user_admin', orgRole: 'org:admin' },
  user: { userId: 'user_member', orgRole: 'org:member' },
  signedOut: { userId: null, orgRole: undefined },
}

let currentRole: Role = 'signedOut'

export const getSession = () => sessions[currentRole]

export const setRole = (role: Role) => {
  currentRole = role
}
