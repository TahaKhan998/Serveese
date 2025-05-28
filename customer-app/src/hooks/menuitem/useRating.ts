import { useEffect, useState } from "react";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "@/app/firebase/config"


const useAverageItemRating = (itemId: string | null) => {
  const [averageRating, setAverageRating] = useState<number | null>(null);
  const [reviewCount, setReviewCount] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!itemId) return;

    const fetchRatings = async () => {
      setLoading(true);
      try {
        const reviewsRef = collection(db, "itemReviews");
        const q = query(reviewsRef, where("menuItemId", "==", itemId));
        const snapshot = await getDocs(q);

        const ratings = snapshot.docs
          .map(doc => doc.data().rating)
          .filter((rating): rating is number => typeof rating === "number");

        if (ratings.length > 0) {
          const total = ratings.reduce((sum, r) => sum + r, 0);
          const avg = total / ratings.length;
          setAverageRating(Number(avg.toFixed(2)));
          setReviewCount(ratings.length);
        } else {
          setAverageRating(null);
          setReviewCount(0);
        }
      } catch (error) {
        console.error("Error fetching item reviews:", error);
        setAverageRating(null);
        setReviewCount(0);
      } finally {
        setLoading(false);
      }
    };

    fetchRatings();
  }, [itemId]);

  return { averageRating, reviewCount, loading };
};

export default useAverageItemRating;
