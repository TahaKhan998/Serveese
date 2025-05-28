import React, { createContext, useContext, useState, ReactNode } from 'react';
import { useTableSession } from './TableSessionContext';
import useOrders from '@/hooks/order/useOrders';
import useMenuItems from '@/hooks/menuitem/useMenuItems';
import { useAuth } from './AuthContext';
import { MenuItem, Order, OrderItem, TableSessionData } from '@/types/common';
import { doc, getDoc, Timestamp } from 'firebase/firestore';
import useOneMenuItemCustomizations from '@/hooks/customization/useOneMenuItemCustomizations';
import useOrder from '@/hooks/order/useOrder';
import { db } from "@/app/firebase/config";
import useOrderItem from '@/hooks/orderitem/useOrderItem';

interface ChatMessages {
  message: string;
  timestamp: string;
  isCustomer: boolean;
  isAud: boolean;
}

interface AiChatContextType {
  messages: ChatMessages[];
  refreshMessages: () => void;
  classification: string;
  orderItems: any[];
  callGpt: (userMessage: string, isAudio: boolean) => Promise<void>;
  isLoading: boolean;
  error: string | null;
}

const AiChatContext = createContext<AiChatContextType | undefined>(undefined);

async function callApi(systemPrompt: string, userPrompt: string, tokens: number): Promise<string | null> {
    const response = await fetch('/api/openai', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            systemPrompt: systemPrompt,
            userPrompt: userPrompt,
        }),
    });

    if (!response.ok) {
        const errorData = await response.json();
        console.error('Error calling /api/openai:', errorData);
        throw new Error(errorData.error || 'API call failed');
    }

    const data = await response.json();
    return data.result?.trim() || null;
}


export const AiChatProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [messages, setMessages] = useState<ChatMessages[]>([]);
  const [classification, setClassification] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { restaurantId } = useTableSession();
  const [restId, setRestId] = React.useState("")
  const getMenuItems = useMenuItems();
  const getOrders = useOrders();
  const getOrder = useOrder();
  const { user } = useAuth();
  const { tableSessionId } = useTableSession();
  const [sessionOrders, setSessionOrders] = useState<Order[]>([]);
  const [menuItems, setMenuItems] = React.useState<MenuItem[]>([])
  const getOrderItemByID = useOrderItem();
  const [orders, setOrders] = React.useState<Order[]>([])
  const getOneMenuItemCustomizations = useOneMenuItemCustomizations()
  const [orderItems, setOrderItems] = React.useState<any[]>([])
  const [TableSessionData, setTableSessionData] = useState<TableSessionData | null>(null);
  const [topSessionItems, setTopSessionItems] = useState<string>("");
  const [topUserPreviousItems, setTopUserPreviousItems] = React.useState('');


  const refreshMessages = () => {
    setMessages([]);
  };

  React.useEffect(() => {
    if (restaurantId)
      setRestId(restaurantId);
  }, [restaurantId])

  React.useEffect(() => {
      const fetchMenuItems = async () => {
        if(restId) {
          const menuitems = await getMenuItems(restId);
          if (menuitems)
            setMenuItems(menuitems);
        }
      }
      fetchMenuItems();
  }, [restId])

  React.useEffect(() => {
      const fetchOrders = async () => {
        if (restId && user) {
          await getOrders(restId, user.uid, (orders: Order[]) => {
            if (orders)
              setOrders(orders);
          });
        }
      }
      fetchOrders();

    }, [restId, user])

  React.useEffect(() => {
    const fetchSessionData = async () => {
      if (!tableSessionId)
        return
      const sessionRef = doc(db, "tableSessions", tableSessionId);
      const sessionSnapshot = await getDoc(sessionRef);
      if (sessionSnapshot.exists()) {
        const TableSessionData = { id: sessionSnapshot.id, ...sessionSnapshot.data() } as TableSessionData;
        setTableSessionData(TableSessionData);
      }
    }
    fetchSessionData()

  }, [tableSessionId])

  const fetchOrderItem = async (order: Order | null) => {
      const tempOrderDetails: OrderItem[] = [];
      if (order && restId) {
        await Promise.all(
          order.orderItemIds.map(async (id) => {
            const orderItem = await getOrderItemByID(restId, id);
            if (orderItem) {
              tempOrderDetails.push(orderItem);
            }
          })
        );
        return tempOrderDetails
    };
  }

React.useEffect(() => {
  const fetchOrders = async () => {
    const tempOrders: Order[] = [];
    
    if (TableSessionData?.restaurantId && TableSessionData.orders.length > 0) {
      await Promise.all(
        TableSessionData.orders.map(async (orderId) => {
          const order = await getOrder(TableSessionData.restaurantId, orderId);
          if (order) tempOrders.push(order);
        })
      );

      setOrders(tempOrders);

      const allOrderIds = tempOrders.map(order => order.id);
      const uniqueOrderIds = Array.from(new Set(allOrderIds));
      const shuffled = uniqueOrderIds.sort(() => 0.5 - Math.random());
      const selectedOrderIds = shuffled.slice(0, Math.min(5, uniqueOrderIds.length));

      const topItems: OrderItem[][] = [];
      for (const orderId of selectedOrderIds) {
        const order = tempOrders.find(o => o.id === orderId);
        if (order) {
          const orderItems = await fetchOrderItem(order);
          if (orderItems) topItems.push(orderItems);
        }
      }

      const namesSet = new Set<string>();
      topItems.forEach(orderItemArr => {
        orderItemArr.forEach(item => {
          namesSet.add(item.name);
        });
      });
      const namesArray = Array.from(namesSet);

      const namesString = namesArray.join(', ');

      setTopSessionItems(namesString);
      console.log("Randomly selected up to 5 unique order item names:", namesArray);
      console.log("Names string for LLM:", namesString);
    }
  };

      fetchOrders();
    }, [TableSessionData?.orders, TableSessionData?.restaurantId]);

React.useEffect(() => {
  const fetchUserPreviousOrders = async () => {
    if (!user || orders.length === 0 || !restId) return;
    if (topUserPreviousItems) return;

    const tempOrders: Order[] = [];
    await Promise.all(
      orders.map(async (item) => {
        const order = await getOrder(restId, item.id);
        if (order) tempOrders.push(order);
      })
    );

    const itemMap: Record<string, { count: number; lastTime: number; name: string }> = {};

    for (const order of tempOrders) {
      const orderItems = await fetchOrderItem(order);
      if (orderItems) {
        orderItems.forEach(item => {
          const key = item.name;
          const orderTime = order.receivedTime instanceof Timestamp
            ? order.receivedTime.seconds
            : (order.receivedTime instanceof Date
                ? Math.floor(order.receivedTime.getTime() / 1000)
                : 0);
          if (!itemMap[key]) {
            itemMap[key] = { count: 1, lastTime: orderTime, name: item.name };
          } else {
            itemMap[key].count += 1;
            if (orderTime > itemMap[key].lastTime) {
              itemMap[key].lastTime = orderTime;
            }
          }
        });
      }
    }
    console.log("User's previous order items:", itemMap);

    const sortedItems = Object.values(itemMap)
      .sort((a, b) => {
        if (b.count !== a.count) return b.count - a.count;
        return b.lastTime - a.lastTime;
      })
      .slice(0, 5);

    const namesArray = sortedItems.map(item => item.name);
    const namesString = namesArray.join(', ');

    setTopUserPreviousItems(namesString);
    console.log("User's most repeated previous item names:", namesArray);
    console.log("Names string for LLM:", namesString);
  };

  fetchUserPreviousOrders();
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [user, orders, restId]);

  function getLastOrder(orders: Order[]): Order | null {

    const statusPriority = ['Received', 'Preparing', 'Serving'];
    for (const status of statusPriority) {
        const filteredOrders = orders.filter(order => order.status === status);
        if (filteredOrders.length > 0) {

            filteredOrders.sort((a, b) => {
                const timeA = a.receivedTime instanceof Timestamp ? a.receivedTime.seconds : 0;
                const timeB = b.receivedTime instanceof Timestamp ? b.receivedTime.seconds : 0;
                return timeB - timeA;
            });
            return filteredOrders[0];
        }
    }

    return null;
}

function addMinutes(time: Date | Timestamp, minutes: number): Date {
  const date = time instanceof Date ? time : new Date(time.seconds * 1000);

  date.setMinutes(date.getMinutes() + minutes);
  return date;
}

function formatTime(date: Date) {
  const hours = date.getHours();
  const minutes = date.getMinutes();
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const formattedHours = hours % 12 || 12;
  const formattedMinutes = minutes < 10 ? '0' + minutes : minutes;
  return `${formattedHours}:${formattedMinutes} ${ampm}`;
}


  const callGpt = async (userMessage: string, isAudio: boolean) => {
    try {
      setIsLoading(true);
      setError(null);
      setOrderItems([]);

      const newCustomerMessage: ChatMessages = {
        message: userMessage,
        timestamp: new Date().toISOString(),
        isCustomer: true,
        isAud: isAudio,
      };

      setMessages((prevMessages) => [...prevMessages, newCustomerMessage]);

      const classificationSystemPrompt = 'You are a helpful assistant. Your task is to classify the user message into the correct intent category.';

      const classificationUserPrompt = `
      Classify the following user message into **one** of these categories:

      - 'placing order': The user wants to place a new food or drink order.
      - 'order tracking': The user is asking about the status, issue, or update of an existing order.
      - 'suggestions': The user is requesting food or drink recommendations not tied to past or group orders.
      - 'session': The user refers to their table, group, or session — either to place a group order or ask for suggestions for the group (e.g., "What did our table order?", "What did others get?", or "Suggestions for our table?").
      - 'previous orders': The user refers to their own past orders — asking what they ordered before, or for suggestions based on their personal order history (e.g., "What did I order last time?", "Suggest something I liked").
      - 'greeting': The user is simply greeting or making small talk (e.g., "Hi", "Hello", "Good evening").
      - 'none': If the message doesn't clearly fit any of the above categories, or if confidence is low.

      Message: "${userMessage}"

      Respond with **only** the category name: 'placing order', 'order tracking', 'suggestions', 'session', 'previous orders', 'greeting', or 'none'.
      `;

      let classificationResult: string | null = null;
      try {
          classificationResult = await callApi(classificationSystemPrompt, classificationUserPrompt, 50);
          if (classificationResult) {
            setClassification(classificationResult.toLowerCase());
          } else {
            setClassification('none');
          }
      } catch (err: any) {
          console.error('Classification API call failed:', err);
          setError(`Failed to classify message: ${err.message}`);
          setIsLoading(false);
          const errorBotMessage: ChatMessages = {
            message: "Sorry, I couldn't understand your request type.",
            timestamp: new Date().toISOString(),
            isCustomer: false,
            isAud: false
          };
          setMessages((prevMessages) => [...prevMessages, errorBotMessage]);
          return;
      }

      const currentClassification = classificationResult?.toLowerCase() || 'none';

      const filteredMenuItems = menuItems.map((item: any) => ({
          name: item.name,
          isAvailable: item.isAvailable
      }));

      const filteredMenuItemsWithCustomizations = menuItems.map((item: any) => ({
        name: item.name,
        customizationIds: item.customizationIds
      }));
      const menuString = filteredMenuItems.map((item) => item.isAvailable ? item.name : '').join(', ');

      // const maxHistory = 5;
      // const recentMessages = messages.slice(-maxHistory); // Not used for API call

        let systemMessage = '';
        if (currentClassification === 'placing order') {

          systemMessage = `
            You are a restaurant chatbot named ServAI, and you assist with processing orders at a restaurant.
            When a customer places an order, you should respond with a JSON array of objects Only use names from this menu: "${menuString}".
            If the items user requested weren't in the menu then do not add that. representing the order items. Each object should have:
            - 'name': The name of the item.
            - 'quantity': The quantity of the item ordered.
            - 'customizations': An array of customizations for the item, if any.

            For example, if the user orders "Two Cheese Burgers with extra pepper and Fries with no salt", your output should be:

            [
              {
                "name": "Cheese Burger",
                "quantity": 2,
                "customizations": ["extra pepper"]
              },
              {
                "name": "Fries",
                "quantity": 1,
                "customizations": ["no salt"]
              }
            ]

            Please ensure that your output strictly follows this format and only returns the JSON array of items, no extra text or explanation.
            `;
        } else if (currentClassification === 'order tracking') {
          try {
              const lastOrder = await getLastOrder(orders);

              if (lastOrder) {
                  let expectedDeliveryTimeMessage = '';

                  if (lastOrder.status === 'Received') {
                      const deliveryTimeRangeStart = addMinutes(lastOrder.receivedTime, 20);
                      const deliveryTimeRangeEnd = addMinutes(lastOrder.receivedTime, 35);
                      expectedDeliveryTimeMessage = `Expect your order to arrive between ${formatTime(deliveryTimeRangeStart)} and ${formatTime(deliveryTimeRangeEnd)}.`;
                  } else if (lastOrder.status === 'Preparing') {
                      const deliveryTimeRangeStart = addMinutes(lastOrder.preparingTime || lastOrder.receivedTime, 10);
                      const deliveryTimeRangeEnd = addMinutes(lastOrder.preparingTime || lastOrder.receivedTime, 20);
                      expectedDeliveryTimeMessage = `Your order is being prepared. Expect delivery between ${formatTime(deliveryTimeRangeStart)} and ${formatTime(deliveryTimeRangeEnd)}.`;
                  } else if (lastOrder.status === 'Serving') {
                      expectedDeliveryTimeMessage = 'Your food is being served. Enjoy your meal!';
                  }

                  systemMessage = `
                      You are a restaurant chatbot named ServAI. You track and manage orders for ${restaurantId}.
                      Status: ${lastOrder.status}.
                      When a user asks for help with an existing order, if status is Received or Preparing then say "Your order is at "${lastOrder.status}" stage. ${expectedDeliveryTimeMessage}.
                      otherwise only say "${expectedDeliveryTimeMessage}".
                  `;
              } else {
                  systemMessage = `
                      You are a restaurant chatbot named ServAI. You track and manage orders for ${restaurantId}.
                      There are no recent orders available. If you need to place a new order or need assistance, please let me know.
                  `;
              }
          } catch (error) {
              console.error("Error fetching last order:", error);
              systemMessage = `
                  You are a restaurant chatbot named ServAI. Sorry, I encountered an error trying to retrieve your order status. Please try again later.
              `;
          }
          } else if (currentClassification === 'previous orders') {
              if (topUserPreviousItems == "") {
                systemMessage = `
                  You are a restaurant chatbot named ServAI, a virtual assistant for ${restaurantId}.
                  You don't see any previous food order items to suggest.
                  Politely let them know, and offer to recommend something from the menu if they'd like.
                  Be friendly and concise in your suggestions.`;
              } else {
                systemMessage = `
                  You are a chatbot named ServAI, a virtual assistant for ${restaurantId}.
                  The following items were previously ordered by this user: ${topUserPreviousItems}.
                  
                  When the user asks for suggestions, recommend 2 or 3 of these items based on their past preferences.
                  Your suggestions **must only come from this list** — do not suggest anything outside it.
                  Explain briefly why the user might enjoy each item again.

                  Be friendly and concise in your suggestions.
                  Make sure to wrap item names in double asterisks, following the format in the example below.

                  Example:
                  Based on what you've ordered before, you might enjoy these again:

                  **1. Veggie Burger:** A delicious plant-based burger with all your favorite toppings, perfect for vegetarians.
                  **2. Grilled Vegetable Salad:** A fresh salad with grilled vegetables, ideal for a light and healthy meal.
                  **3. Margherita Pizza:** A classic pizza with fresh mozzarella and tomatoes, a vegetarian favorite.
                `;
              }
          } else if (currentClassification === 'session') {
              if (topSessionItems == "") {
                systemMessage = `
                  You are a restaurant chatbot named ServAI, a virtual assistant for ${restaurantId}.
                  No other orders on user's current table is available, but You can recommend something from our menu if you'd like.
                  Be friendly and concise in your suggestions.`;
              }else{
                systemMessage = `
                  You are a restaurant chatbot named ServAI, a virtual assistant for ${restaurantId}.
                  The following items have been recently ordered at this table: ${topSessionItems}.
                  When the user asks for suggestions, recommend 2 or 3 of these popular items, explaining briefly why they might enjoy them.
                  Only suggest items from this list. If the list is empty, respond with "No recent popular items to suggest at this table, but I can recommend something from our menu if you'd like.
                  Be friendly and concise in your suggestions.
                  Make sure to wrap item names in double asteriks same as example provided below.
                  Example:
                    These are some of the popular items from your current session:\n
                    **1. Veggie Burger:** A delicious plant-based burger with all your favorite toppings, perfect for vegetarians.\n
                    **2. Grilled Vegetable Salad:** A fresh salad with grilled vegetables, ideal for a light and healthy meal.\n
                    **3. Margherita Pizza:** A classic pizza with fresh mozzarella and tomatoes, a vegetarian favorite.\n
                  `
                ;
              }
              
            }
            else if (currentClassification === 'suggestions') {
          systemMessage = `
              You are ServAI, a chatbot designed to recommend food items from the menu at ${restaurantId}.
              When a user asks for suggestions, you should:

              1. Search the available items on the menu for the closest matches based on:
                  - Food category (e.g., burger, pizza, salad, etc.)
                  - Ingredients or dietary needs (e.g., vegetarian, vegan, gluten-free, etc.)
                  - Cuisine type (e.g., Italian, American, etc.)
                  - Similar flavor profiles (e.g., spicy, sweet, savory, etc.)
              2. Filter out unavailable items from the menu, ensuring only available food items are considered in the suggestions.
              3. Recommend 2 or 3 food items that best match their preferences or requirements.
              4. Explain why these items are a good fit based on their needs and tastes.
              5. Make sure to wrap item names in double asteriks same as example provided below.

              If there are no exact matches, suggest similar items from the same category or with related ingredients that might interest them.

              Important: Only suggest items that are currently available based on this menu: "${menuString}". Unavailable items should not be included in the suggestions.

              Here's an example of how you can structure your suggestion response:

              Example:
              "Based on your request for a vegetarian option, I recommend the following available items from the menu (make sure not to add food names inside of asterisks):
              **1. Veggie Burger:** A delicious plant-based burger with all your favorite toppings, perfect for vegetarians.
              **2. Grilled Vegetable Salad:** A fresh salad with grilled vegetables, ideal for a light and healthy meal.
              **3. Margherita Pizza:** A classic pizza with fresh mozzarella and tomatoes, a vegetarian favorite.

              Let me know if you'd like more details on any of these, or if you'd prefer something else!"
          `;
        }
        else if (currentClassification === 'greeting') {
            systemMessage = `
              You are a restaurant chatbot named ServAI, working at ${restaurantId} Restaurant.
              The user may express appreciation with phrases like "How are you?" or "You're a good bot."
              Respond politely and in a friendly tone, acknowledging their kindness with a brief thank you or a warm response.
              Keep your replies professional but approachable, always reflecting the welcoming atmosphere of ${restaurantId}.
            `;
        } else {
            systemMessage = `
              You are a restaurant chatbot named ServAI, serving customers at ${restaurantId} Restaurant.
              Your role is to assist with orders, provide help for existing orders, suggest food options, and respond to user greetings.
              If the user's question falls outside these topics, respond politely with:
              "I'm sorry, I can't assist with that. But I can help you place an order, track an existing order, or recommend food items from our menu."
              Always ensure your responses align with the services and experience at ${restaurantId} Restaurant.
            `;
        }


      let botResponse: string | null = null;
      try {
          botResponse = await callApi(systemMessage, userMessage, 500);
      } catch (err: any) {
          console.error('Main completion API call failed:', err);
          setError(`Failed to get response: ${err.message}`);
          const errorBotMessage: ChatMessages = {
            message: "Sorry, I encountered an error trying to process your request.",
            timestamp: new Date().toISOString(),
            isCustomer: false,
            isAud: false
          };
          setMessages((prevMessages) => [...prevMessages, errorBotMessage]);
          setIsLoading(false);
          return;
      }


      if (currentClassification === 'placing order' && botResponse) {
            let obj: any[] = [];
            try {
                obj = JSON.parse(botResponse);
                if (!Array.isArray(obj)) {
                    console.error("Placing order response was not a JSON array:", botResponse);
                    throw new Error("Received invalid order format from AI.");
                }
            } catch (parseError) {
                console.error("Failed to parse initial order JSON:", parseError, "Response was:", botResponse);
                setError("Sorry, I couldn't understand the order details. Could you please try phrasing it differently?");
                 const errorBotMessage: ChatMessages = {
                    message: "Sorry, I couldn't quite understand the order details. Could you please try phrasing that again?",
                    timestamp: new Date().toISOString(),
                    isCustomer: false,
                    isAud: false
                  };
                  setMessages((prevMessages) => [...prevMessages, errorBotMessage]);

                setIsLoading(false);
                return;
            }


            const matchedOrder = await Promise.all(
              obj.map(async (orderItem: any) => {
                if (!orderItem || typeof orderItem.name !== 'string') {
                    console.warn("Skipping invalid order item:", orderItem);
                    return null; 
                }
                console.log("Order item:", orderItem);

                const menuItem = filteredMenuItemsWithCustomizations.find(item => item.name.toLowerCase() === orderItem.name.toLowerCase());

                if (!menuItem) {
                    console.warn(`Menu item "${orderItem.name}" not found for customizations.`);
                     return {
                        name: orderItem.name,
                        quantity: orderItem.quantity,
                        customizations: [], 
                        note: `Item not found in menu for customization check. Requested: ${JSON.stringify(orderItem.customizations)}`
                     };
                }

                if (orderItem.customizations && Array.isArray(orderItem.customizations) && orderItem.customizations.length > 0) {
                    let menuItemCust: any | null = null;
                    try {
                        menuItemCust = await getOneMenuItemCustomizations(restId, menuItem); 
                    } catch (custFetchError) {
                        console.error(`Error fetching customizations for ${menuItem.name}:`, custFetchError);
                        return {
                            name: orderItem.name,
                            quantity: orderItem.quantity,
                            customizations: [],
                            note: `Error fetching customization options. Requested: ${JSON.stringify(orderItem.customizations)}`
                        };
                    }


                    const filteredCustomizations = menuItemCust ? menuItemCust.map((item: any) => ({
                        name: item.name, 
                        options: item.options?.map((option: any) => option.name)
                    })) : [];


                    if (filteredCustomizations.length > 0) {
                        const customizationSystemPrompt = 'You are a helpful assistant. Map requested customizations to available options and output JSON.';
                        const customizationUserPrompt = `
                            Map the requested customizations from ${JSON.stringify(orderItem.customizations)} for the item ${orderItem.name} to the actual available customizations in ${JSON.stringify(filteredCustomizations)}.
                            Available format: [{"name": "CategoryName", "options": ["Option1", "Option2", ...]}, ...].
                            Requested format: ["extra mayo", "barbeque sauce", "cheddar cheese", "extra bacon"].
                            Output ONLY the final JSON object for the item, including 'name', 'quantity', 'customizations' (mapped according to available structure), and a 'note' field for requests that couldn't be mapped to an available option or category.
                            Ensure that minor variations (like "extra mayo") are mapped to the correct options (e.g., "Mayo") if the option exists, and do NOT add such variations to the note if mapped.
                            If a request like "extra bacon" doesn't match any category/option, add it to the 'note'.
                            The 'customizations' array in the output should follow this structure: [{"name": "CategoryName", "options": ["MappedOption1", "MappedOption2"]}].
                            If no requested customizations can be mapped, the 'customizations' array should be empty.

                            Example Input:
                            Item Name: Bacon Burger, quantity: ${orderItem.quantity}
                            Requested Customizations: ["extra mayo", "barbeque sauce", "cheddar cheese", "extra bacon"]
                            Available Customizations: [{"name": "Condiment", "options": ["Mayo", "Ketchup", "BBQ"]}, {"name": "Cheese", "options": ["Cheddar", "Swiss"]}]

                            Example Output JSON:
                            {
                              "name": "Bacon Burger",
                              "quantity": ${orderItem.quantity},
                              "customizations": [
                                {"name": "Condiment", "options": ["Mayo", "BBQ"]},
                                {"name": "Cheese", "options": ["Cheddar"]}
                              ],
                              "note": "extra bacon"
                            }
                        `;

                        let customizationApiResponse: string | null = null;
                        try {
                            customizationApiResponse = await callApi(customizationSystemPrompt, customizationUserPrompt, 500);

                            const potentialJson = customizationApiResponse?.match(/\{[\s\S]*\}/)?.[0];

                            if (potentialJson) {
                                const parsedItem = JSON.parse(potentialJson);
                                parsedItem.quantity = orderItem.quantity;
                                console.log("Parsed customization API response:", parsedItem);
                                return parsedItem;
                            } else {
                                console.error("Could not extract valid JSON from customization API response:", customizationApiResponse);
                                throw new Error("Invalid JSON format in customization response.");
                            }
                        } catch (customizationError: any) {
                            console.error("Failed during customization mapping API call or parsing:", customizationError);
                            return {
                                name: orderItem.name,
                                quantity: orderItem.quantity,
                                customizations: [],
                                note: `Failed to map customizations. Requested: ${JSON.stringify(orderItem.customizations)}`
                            };
                        }
                    } else {
                         return {
                             name: orderItem.name,
                             quantity: orderItem.quantity,
                             customizations: [],
                             note: `Requested: ${JSON.stringify(orderItem.customizations)}`
                         };
                    }

                } else {
                  return {
                        name: orderItem.name,
                        quantity: orderItem.quantity,
                        customizations: [],
                        note: ""
                    };
                }
              })
            );

            const validOrderItems = matchedOrder.filter(item => item !== null);
            setOrderItems(validOrderItems); 
            console.log("Valid order items:", validOrderItems);

            const orderSummarySystemPrompt = 'You are a helpful assistant. Format the final order details nicely for the user.';
            const orderSummaryUserPrompt = `
                You just processed an order. Please format the final details in a nice, user-friendly, human-readable list.
                Tell the user to "Please confirm your order below and proceed to checkout." at the end.
                When an item has multiple customization options selected within the same category, join them with "and".
                If an item has a 'note', display it clearly (e.g., 'with note: "extra bacon"'). If note is empty, don't display it.
                If customizations array is empty, don't mention customizations.

                Final Order Data: ${JSON.stringify(validOrderItems)}

                Make sure to wrap item names in double asteriks same as example provided below.
                Example Formatting:
                Okay, please confirm your order below:

                **- 2 x Cheese Burgers** with Condiment: Mayo and BBQ, Cheese: Cheddar and note: "extra bacon"
                **- 1 x Fries** with note: "no salt"
                **- 1 x Coke**

                Please confirm your order below and proceed to checkout.

                Another Example:
                Okay, please confirm your order below:

                **- 1 x Veggie Burger**
                **- 1 x Margherita Pizza** with Topping: Olives

                Please confirm your order below and proceed to checkout.
            `;

            let formattedOrderResponse: string | null = "Okay, here's your order summary. Please proceed to checkout."; 
            try {
                formattedOrderResponse = await callApi(orderSummarySystemPrompt, orderSummaryUserPrompt, 500);
            } catch (summaryError: any) {
                console.error("Order summary API call failed:", summaryError);
                 setError("Failed to generate the final order summary, but your items are ready for checkout.");
            }

            const finalBotMessage: ChatMessages = {
              message: formattedOrderResponse || "Sorry, an error occurred while summarizing the order. Please check the items and proceed to checkout.",
              timestamp: new Date().toISOString(),
              isCustomer: false,
              isAud: false
            };

            setMessages((prevMessages) => [...prevMessages, finalBotMessage]);

        } else {
             const newBotMessage: ChatMessages = {
                message: botResponse || "Sorry, an error occurred.",
                timestamp: new Date().toISOString(),
                isCustomer: false,
                isAud: false
            };
            setMessages((prevMessages) => [...prevMessages, newBotMessage]);
        }

        setIsLoading(false);


    } catch (err: any) {
      console.error("Error in callGpt main try block:", err);
      if (!error) {
         setError(err.message || 'An unexpected error occurred.');
      }
      const lastMessageIsError = messages[messages.length -1]?.message.startsWith("Sorry");
      if (!lastMessageIsError) {
         const errorBotMessage: ChatMessages = {
            message: "Sorry, something went wrong processing your request.",
            timestamp: new Date().toISOString(),
            isCustomer: false,
            isAud: false
          };
          setMessages((prevMessages) => [...prevMessages, errorBotMessage]);
      }
      setIsLoading(false);
    }
  };

  return (
    <AiChatContext.Provider value={{ messages, refreshMessages, callGpt, orderItems, classification, isLoading, error }}>
      {children}
    </AiChatContext.Provider>
  );
};


export const useAiChat = (): AiChatContextType => {
  const context = useContext(AiChatContext);
  if (!context) {
    throw new Error('useAiChat must be used within an AiChatProvider');
  }
  return context;
};