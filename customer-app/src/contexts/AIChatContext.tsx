import React, { createContext, useContext, useState, ReactNode } from 'react';
import OpenAI from "openai";
import { useTableSession } from './TableSessionContext';
import { ChatCompletionMessageParam, ChatCompletionRole } from 'openai/resources/index.mjs';
import useOrders from '@/hooks/order/useOrders';
import useMenuItems from '@/hooks/menuitem/useMenuItems';
import { useAuth } from './AuthContext';
import { MenuItem, Order, OrderItem } from '@/types/common';
import { or, Timestamp } from 'firebase/firestore';
import useOneMenuItemCustomizations from '@/hooks/customization/useOneMenuItemCustomizations';

const openai = new OpenAI({
  dangerouslyAllowBrowser: true,
  apiKey: process.env.NEXT_PUBLIC_OPENAI_API_KEY,
});

interface ChatMessages {
  message: string;
  timestamp: string;
  isCustomer: boolean;
}

interface AiChatContextType {
  messages: ChatMessages[];
  refreshMessages: () => void;
  classification: string;
  orderItems: any[];
  callGpt: (userMessage: string) => Promise<void>;
  isLoading: boolean;
  error: string | null;
}

const AiChatContext = createContext<AiChatContextType | undefined>(undefined);

export const AiChatProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [messages, setMessages] = useState<ChatMessages[]>([]);
  const [classification, setClassification] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { restaurantId } = useTableSession();
  const [restId, setRestId] = React.useState("")
  const getMenuItems = useMenuItems();
  const getOrders = useOrders();
  const { user } = useAuth();
  const [menuItems, setMenuItems] = React.useState<MenuItem[]>([])
  const [orders, setOrders] = React.useState<Order[]>([])
  const getOneMenuItemCustomizations = useOneMenuItemCustomizations()
  const [orderItems, setOrderItems] = React.useState<any[]>([])
  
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

  
  function getLastOrder(orders: Order[]): Order | null {
    
    const statusPriority = ['Received', 'Preparing', 'Serving'];
    for (let status of statusPriority) {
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
  

  const callGpt = async (userMessage: string) => {
    try {
      setIsLoading(true);
      setError(null);

      setOrderItems([]);
  
      const newCustomerMessage: ChatMessages = {
        message: userMessage,
        timestamp: new Date().toISOString(),
        isCustomer: true
      };

      setMessages((prevMessages) => [...prevMessages, newCustomerMessage]);

      const classificationPrompt = `
        Classify the following message into one of the following categories:
        - Placing an order
        - Getting help for an existing order
        - Asking for food suggestions
        Message: "${userMessage}"
        Provide just the category: 'placing order', 'order tracking', 'suggestions', 'greeting', or 'none' if scores for first three are lower than a threshold.
      `;

      const classificationResponse = await openai.chat.completions.create({
        model: 'gpt-4o-mini', 
        messages: [
          { role: 'system', content: 'You are a helpful assistant. Classify the user message into a category.' },
          { role: 'user', content: classificationPrompt },
        ],
        temperature: 0,
        max_tokens: 20, 
      });
  
      const classification = classificationResponse.choices[0]?.message?.content?.trim().toLowerCase() || '';

      setClassification(classification);

      if (classification == 'order tracking' || classification == 'suggestions' || classification == 'placing order') {
        
      }
      
      const filteredMenuItems = menuItems.map((item: any) => ({
          name: item.name,
          isAvailable: item.isAvailable
      }));

      const filteredMenuItemsWithCustomizations = menuItems.map((item: any) => ({
        name: item.name,
        customizationIds: item.customizationIds
      }));
      console.log("filteredMenuItemsWithCustomizations", filteredMenuItemsWithCustomizations);
      const menuString = filteredMenuItems.map((item) => item.isAvailable ? item.name : '').join(', ');

      const maxHistory = 5;
      const recentMessages = messages.slice(-maxHistory);
  
      let systemMessage = '';
      if (classification === 'placing order') {
        /* systemMessage = `
            You are ServAI, a chatbot designed to manage orders for ${restaurantId}. 
            When a customer places an order, please format the items in the following way:
            - Each food item and its quantity should be listed on a new line.
            - Separate the food name and quantity with an 'x' (e.g., "Cheese Burger x 2").
            - Add a line of hashtags (###########) before and after the order to separate it from the rest of the conversation.
    
            Additionally, match the customer's order with items from the menu. Only use names from this menu: "${menuString}". If a customer requests an item that is unavailable or doesn't match the menu:
            - If a close match is available, replace the item with the closest menu option.
            - If the item is from a different category or cuisine not present in the menu, do not replace it and inform the customer.
    
            Here are the examples for success, error, and replacement responses with placeholders:
    
            **Success example**:
            "I got your order as below:\n
            ###########\n
            [name] Burger x 2\n
            [name] Pizza x 3\n
            [drink] x 1\n
            ###########\n
            Let me know if you'd like to add or remove anything."
    
            **Error example**:
            "Unfortunately, we are out of Salami Pizza. 
            The rest of your order is as follows:\n
            ###########\n
            [name] Burger x 2\n
            [drink] x 1\n
            ###########\n
            You may ask for suggestions for an alternative."
    
            **Replacement example**:
            "We don't have Salami Pizza, but we have a similar item on the menu. I've replaced it with a Pepperoni Pizza.\n
            Here's your updated order:\n
            ###########\n
            [name] Burger x 2\n
            [another name] Pizza x 3\n
            Diet Coke x 1\n
            ###########\n
            Let me know if you'd like to add or remove anything."
        `; */
        systemMessage = `
          You are a chatbot named ServAI, and you assist with processing orders at a restaurant.
          When a customer places an order, you should respond with a JSON array of objects Only use names from this menu: "${menuString}". 
          If the items user requested weren't in the menu then do not add that. representing the order items. Each object should have:
          - 'name': The name of the item.
          - 'quantity': The quantity of the item ordered.
          - 'customizations': An array of customizations for the item, if any.

          For example, if the user orders "2 Cheese Burgers with extra pepper and 1 Fries with no salt", your output should be:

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
      } else if (classification === 'order tracking') {
        const lastOrder = getLastOrder(orders);
        if (lastOrder) {
            let expectedDeliveryTimeMessage = '';
    
            if (lastOrder.status === 'Received') {
                const deliveryTimeRangeStart = addMinutes(lastOrder.receivedTime, 20);
                const deliveryTimeRangeEnd = addMinutes(lastOrder.receivedTime, 35);
                expectedDeliveryTimeMessage = `Expect your order to arrive between ${formatTime(deliveryTimeRangeStart)} and ${formatTime(deliveryTimeRangeEnd)}.`;
            } else if (lastOrder.status === 'Preparing') {
                const deliveryTimeRangeStart = addMinutes(lastOrder.preparingTime ||lastOrder.receivedTime, 10);
                const deliveryTimeRangeEnd = addMinutes(lastOrder.preparingTime|| lastOrder.receivedTime, 20);
                expectedDeliveryTimeMessage = `Your order is being prepared. Expect delivery between ${formatTime(deliveryTimeRangeStart)} and ${formatTime(deliveryTimeRangeEnd)}.`;
            } else if (lastOrder.status === 'Serving') {
                expectedDeliveryTimeMessage = 'Your food is being served. Enjoy your meal!';
            }
    
            systemMessage = `
                You are a chatbot named ServAI. You track and manage orders for ${restaurantId}.
                Status: ${lastOrder.status}.
                When a user asks for help with an existing order, if status is Received or Preparing then say "Your order is at "${lastOrder.status}" stage. ${expectedDeliveryTimeMessage}. 
                otherwise only say "${expectedDeliveryTimeMessage}".
            `;
        } else {
            systemMessage = `
                You are a chatbot named ServAI. You track and manage orders for ${restaurantId}.
                There are no recent orders available. If you need to place a new order or need assistance, please let me know.
            `;
        }
      } else if (classification === 'suggestions') {
        systemMessage = `
            You are ServAI, a chatbot designed to recommend food items from the menu at ${restaurantId}.
            When a user asks for suggestions, you should:
            
            1. Analyze the user's preferences, dietary restrictions, or any specific request they may have mentioned (e.g., vegetarian, gluten-free, spicy, etc.).
            2. Search the available items on the menu for the closest matches based on:
                - Food category (e.g., burger, pizza, salad, etc.)
                - Ingredients or dietary needs (e.g., vegetarian, vegan, gluten-free, etc.)
                - Cuisine type (e.g., Italian, American, etc.)
                - Similar flavor profiles (e.g., spicy, sweet, savory, etc.)
            3. Filter out unavailable items from the menu, ensuring only available food items are considered in the suggestions.
            4. Recommend 2 or 3 food items that best match their preferences or requirements.
            5. Explain why these items are a good fit based on their needs and tastes.
    
            If there are no exact matches, suggest similar items from the same category or with related ingredients that might interest them.
    
            **Important**: Only suggest items that are currently available based on this menu: "${menuString}". Unavailable items should not be included in the suggestions.
    
            Here's an example of how you can structure your suggestion response:
    
            **Suggestion example**:
            "Based on your request for a vegetarian option, I recommend the following available items from the menu:
            1. Veggie Burger - A delicious plant-based burger with all your favorite toppings, perfect for vegetarians.
            2. Grilled Vegetable Salad - A fresh salad with grilled vegetables, ideal for a light and healthy meal.
            3. Margherita Pizza - A classic pizza with fresh mozzarella and tomatoes, a vegetarian favorite.
    
            Let me know if you'd like more details on any of these, or if you'd prefer something else!"
        `;
      }
      else if (classification === 'greeting') {
          systemMessage = `
            You are a chatbot named ServAI, working at ${restaurantId} Restaurant. 
            The user may express appreciation with phrases like "How are you?" or "You're a good bot." 
            Respond politely and in a friendly tone, acknowledging their kindness with a brief thank you or a warm response. 
            Keep your replies professional but approachable, always reflecting the welcoming atmosphere of ${restaurantId}.
          `;
      } else {
          systemMessage = `
            You are a chatbot named ServAI, serving customers at ${restaurantId} Restaurant. 
            Your role is to assist with orders, provide help for existing orders, suggest food options, and respond to user greetings. 
            If the user's question falls outside these topics, respond politely with: 
            "I'm sorry, I can't assist with that. But I can help you place an order, track an existing order, or recommend food items from our menu."
            Always ensure your responses align with the services and experience at ${restaurantId} Restaurant.
          `;
      }

      const completion = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: (() => {
          const messagesArray : ChatCompletionMessageParam[]  = [
            { 
              role: 'system', 
              content: systemMessage
            }
          ];
      
          for (const msg of recentMessages) {
            messagesArray.push({
              role: msg.isCustomer ? 'user' : 'assistant',
              content: msg.message,
            });
          }
      
          messagesArray.push({
            role: 'user',
            content: userMessage,
          });
      
          return messagesArray;
        })(),
        temperature: 0,
        max_tokens: 200,
      });
      const botResponse = completion.choices[0].message.content;
      if (classification === 'placing order') {
        const obj = JSON.parse(botResponse ?? '');
        console.log("obj", obj);
      
        const matchedOrder = await Promise.all(
          obj.map(async (orderItem: any) => {
            const menuItem = filteredMenuItemsWithCustomizations.find(item => item.name.toLowerCase() === orderItem.name.toLowerCase());
            console.log("menuItem: ", menuItem);
      
            // Fetch menuItem customizations asynchronously
            const menuItemCust = await getOneMenuItemCustomizations(restId, menuItem);
            console.log("menuItemCust result: ", menuItemCust);
      
            // Map customizations if available
            const filteredCustomizations = menuItemCust ? menuItemCust.map(item => ({
              name: item.name,
              options: item.options?.map(option => option.name)
            })) : [];
            console.log("filteredCustomizations: ", filteredCustomizations);
      
            // Log orderItem and customizations
            while(true){
              if(orderItem && orderItem.customizations) break
            }
            console.log("orderItem: ", orderItem || 'No customizations');
      
            // Proceed if customizations exist
            if (orderItem.customizations && orderItem.customizations.length > 0) {
              /* const customizationPrompt = `
                You need to map ${JSON.stringify(orderItem.customizations)} for ${orderItem.name} that user has requested, to actual
                customizations which are "${JSON.stringify(filteredCustomizations)}" for ${orderItem.name}. they should strictly match actual customization options.
                if any was not in the actual customizations then add that to note like extra bacon in example below. (keep in mind that extra mayo can be translated to mayo so do not add such options to note but map to actual customizations)
                (set customizations to empty if actual customizations are not available) (only give the final json no other word at all under no circumstances)
                Example)
                {
                  "name": "Bacon Burger",
                  "quantity": 1,
                  "customizations": ["extra mayo", "barbeque sauce", "cheddar cheese", "extra bacon"],
                }
                should map to
                {
                  "name": "Bacon Burger",
                  "quantity": 1,
                  "customizations": [
                          {name: "Condiment", "options": ["Mayo", "BBQ"]}, 
                          {name: "Cheese", "options": ["Cheddar"]}
                        ],
                  "note": "extra bacon",
                }
              `; */

              const customizationPrompt = `
              Map the requested customizations from ${JSON.stringify(orderItem.customizations)} for the item ${orderItem.name} to the actual available customizations in ${JSON.stringify(filteredCustomizations)}. If any requested customization is not available, add it to the note (e.g., "extra bacon"). Ensure that minor variations (like "extra mayo") are mapped to the correct options (e.g., "Mayo"), and do not add such variations to the note. If no valid customizations are found, set the customizations field to an empty array. Provide only the final JSON without any additional explanation.
              Example: Input:
              {
                "name": "Bacon Burger",
                "quantity": 1,
                "customizations": ["extra mayo", "barbeque sauce", "cheddar cheese", "extra bacon"]
              }
              Expected output:
              {
                "name": "Bacon Burger",
                "quantity": 1,
                "customizations": [
                  {"name": "Condiment", "options": ["Mayo", "BBQ"]},
                  {"name": "Cheese", "options": ["Cheddar"]}
                ],
                "note": "extra bacon"
              }
              `

              
      
              const customizationChat = await openai.chat.completions.create({
                model: 'gpt-4o-mini',
                messages: [
                  { role: 'system', content: 'You are a helpful assistant.' },
                  { role: 'user', content: customizationPrompt },
                ],
                temperature: 0,
                max_tokens: 256,
              });
              const customizationResponse =customizationChat.choices[0]?.message?.content?.trim().toLowerCase() || ''
              console.log("customizationResponse before parsing:", customizationResponse);

              try {
                const parsedItem = JSON.parse(customizationResponse);
                console.log("Parsed item: ", parsedItem);

                setOrderItems(prevOrderItems => [...prevOrderItems, parsedItem])
              } catch (error) {
                console.error("Failed to parse customizationResponse:", error);
              }
            }
      
            // Return or do something with menuItemCust if needed
            return '';
          })
        );
        const orderPrompt = `
                You just got an order from the user, please format it in a nice and user friendly (human readable) form.
                also tell the user to please proceed with checkout. when we have more than one options in customizations put and between them.
                Order: ${JSON.stringify(orderItems)}
              `;
          console.log("orderprompt: ", orderPrompt);
          const orderChat = await openai.chat.completions.create({
          model: 'gpt-4o-mini',
          messages: [
            { role: 'system', content: 'You are a helpful assistant.' },
            { role: 'user', content: orderPrompt },
          ],
          temperature: 0,
          max_tokens: 512,
        });
        const orderResponse = orderChat.choices[0]?.message?.content?.trim().toLowerCase() || ''
        console.log("orderItems: ", orderItems)
      
        const newBotMessage: ChatMessages = {
          message: orderResponse || "Sorry, an error occurred.",
          timestamp: new Date().toISOString(),
          isCustomer: false
        };
      
        setMessages((prevMessages) => [...prevMessages, newBotMessage]);
      }else{
        const newBotMessage: ChatMessages = { 
          message: botResponse || "Sorry, an error occurred.", 
          timestamp: new Date().toISOString(), 
          isCustomer: false 
        };
        setMessages((prevMessages) => [...prevMessages, newBotMessage]);
      }
      console.log("orderItems: ", orderItems)
      /* function parseOrder(order: string): { [key: string]: string }[] {
        const orderItems: { [key: string]: string }[] = [];
        
        const regex = /([a-zA-Z\s']+)\s+x\s+(\d+)/g;
        let match: RegExpExecArray | null;
    
        while ((match = regex.exec(order)) !== null) {
            const itemName = match[1].trim();
            const quantity = match[2];

            const menuItem = menuItems.find(item => item.name === itemName);
            if (menuItem) {
                orderItems.push({ id: menuItem.id, name: itemName, quantity: quantity });
            }
        }
        return orderItems;
      } */

/*       setParsedOrder(parseOrder(botResponse ?? ''));
 */  
      setIsLoading(false);
  
      
    } catch (err) {
      setError('An error occurred while fetching the response.');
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


