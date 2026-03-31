// Guess therapist gender from name (for API data that doesn't have gender)
export const getTherapistGenderFromName = (name) => {
  if (!name) return 'male';
  
  const femaleNames = ['lily', 'sarah', 'emma', 'jessica', 'anna', 'maria', 'lisa', 'mary', 'nancy', 'linda'];
  const nameLower = name.toLowerCase();
  
  if (femaleNames.some(fName => nameLower.includes(fName))) {
    return 'female';
  }
  
  return 'male';
};

// Format therapist display name
export const formatTherapistName = (therapist) => {
  if (!therapist) return 'Unknown';
  return therapist.alias || therapist.name || `Therapist ${therapist.id}`;
};

// Check if therapist is available
export const isTherapistAvailable = (therapist, date, time) => {
  if (!therapist) return false;
  return therapist.is_available === true;
};