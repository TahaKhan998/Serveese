import { doc, getDoc } from "firebase/firestore";
import { db } from "@/app/firebase/config";
import { User } from "@/types/common";

const useUser = () => {
  const getUserByID = async (userId: string): Promise<User | null> => {
    try {
      const userRef = doc(db, "users", userId);
      const userSnapshot = await getDoc(userRef);

      if (userSnapshot.exists()) {
        const user = userSnapshot.data() as User;
        return user;
      } else {
        return null;
      }
    } catch (err) {
      console.error(err);
      return null;
    }
  };

  return getUserByID;
};

export default useUser;
