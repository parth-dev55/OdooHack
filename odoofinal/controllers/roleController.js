const roleMessage = (area) => (req, res) => res.status(200).json({ message: `Welcome to the ${area} area.`, user: req.user.name, role: req.user.role });
export const fleet = roleMessage('fleet management');
export const dispatcher = roleMessage('dispatcher');
export const safety = roleMessage('safety');
export const finance = roleMessage('finance');
