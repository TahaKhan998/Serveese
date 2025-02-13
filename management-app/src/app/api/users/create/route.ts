// server side user creation

import { NextRequest, NextResponse } from 'next/server';
import { initAdmin } from '@/app/firebase/firebaseAdmin';

async function registerEmployee(employeeName: string, employeeEmail: string, restaurantId: string) {
  
  const app = await initAdmin();

  // generate `EMP-XXXX` ID for employee, this can be changed later

  async function generateID(): Promise<string> {
    let idExists = true;
    let candidateID = "";
  
    while (idExists) {
      const randomNum = Math.floor(Math.random()*9000 + 1000); // generate an id between 1000 and 9999
      candidateID = `EMP-${randomNum}`;
  
      const employeeRef = app.firestore().collection("employee");
      const querySnapshot = await employeeRef.where("employeeID", "==", candidateID).limit(1).get();
  
      idExists = !querySnapshot.empty;
    }
    return candidateID;
  }

  // generate random password of length 8 for employee
  
  function generatePassword() {
    let password = ""
    const length = 8
    const charSet = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()?="
    for (let i = 0; i <= length; i++){
      const randomIdx = Math.floor(Math.random() * charSet.length);
      password += charSet[randomIdx];
    }
    return password;
  }

  
  try {

    const employeePassword = generatePassword();
    const employeeID = await generateID();

    // create new user
    const userRecord = await app.auth().createUser({
      email: employeeEmail,
      password: employeePassword,
    });

    // create new employee doc for user
    const employeeRef = app.firestore().collection("employee").doc(userRecord.uid);
    await employeeRef.set({
      employeeID,
      employeeName,
      employeeEmail,
      employeeRole: { isManager: false, isEmployee: true },
      restaurantId,
    });

    return { employeeID, employeePassword };
  } catch (error) {
    console.error(error);
    throw error;
  }
}

// POST method to create a user
// only a logged in manager should be allowed to call this method

export async function POST(request: NextRequest) {
  const authToken = request.headers.get("authorization")?.split("Bearer ")[1] || null;
  let user;
  
  const app = await initAdmin();
  const auth = app.auth()

  if (authToken) {
      try {
          // user information for user that called the method
          user = await auth.verifyIdToken(authToken);
      } catch (error) {
          console.error(error);
          return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
  } else {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  

  // collect employee data for user that called the method
  const authEmployeeRef = app.firestore().collection("employee").doc(user.uid);
  const authEmployeeSnapshot = await authEmployeeRef.get();
  const authEmployeeData = authEmployeeSnapshot.data();

  // check that the user is a manager
  if (!authEmployeeData || !authEmployeeData.employeeRole?.isManager) {
      return NextResponse.json({ error: "Unauthorized: Manager access only" }, { status: 403 });
  }

  const restaurantId = authEmployeeData.restaurantId;
  const { employeeName, employeeEmail } = await request.json();

  try {
    const result = await registerEmployee(employeeName, employeeEmail, restaurantId);
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}