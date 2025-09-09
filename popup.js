document.addEventListener( 'DOMContentLoaded', () => {
  // Function to check if the tab is fully loaded before executing the script
  const waitForTabLoad = ( tabId ) => {
    chrome.tabs.get( tabId, ( tab ) => {
      // If the tab's status is 'complete', proceed with the script injection.
      if ( tab.status === 'complete' ) {
        chrome.scripting.executeScript( {
          target: { tabId: tabId },
          files: ['contentScript.js']
        }, () => {
          // Once the script is injected, get the results from it.
          chrome.tabs.sendMessage( tabId, { action: "getResults" }, ( response ) => {
            if ( response ) {
              // Update the popup UI with the results
              document.getElementById( 'remaining-total' ).textContent = response.remaining.total
              document.getElementById( 'remaining-days' ).textContent = Math.floor( response.remaining.days || 0 )
              document.getElementById( 'remaining-remainder' ).textContent = response.remaining.remainder

              document.getElementById( 'completed-total' ).textContent = response.completed.total
              document.getElementById( 'completed-days' ).textContent = Math.floor( response.completed.days || 0 )
              document.getElementById( 'completed-remainder' ).textContent = response.completed.remainder

              document.getElementById("note").textContent = ""

            } else {
              document.getElementById( 'note' ).textContent = "Could not find 'Completed Work' column. Ensure the page is loaded and try again."
            }
          } )
        } )
      } else {
        // If the tab is still loading, wait a short period and check again.
        setTimeout( () => waitForTabLoad( tabId ), 200 )
      }
    } )
  }

  // Get the active tab and start the check
  chrome.tabs.query( { active: true, currentWindow: true }, ( tabs ) => {
    if ( tabs.length > 0 ) {
      const tab = tabs[0]
      // Check if the URL contains the specific string
      if ( tab.url.includes( '_backlogs/backlog' ) ) {
        waitForTabLoad( tab.id )
      } else {
        document.getElementById( 'remaining-total' ).textContent = "-"
        document.getElementById( 'remaining-days' ).textContent = "-"
        document.getElementById( 'remaining-remainder' ).textContent = "-"

        document.getElementById( 'completed-total' ).textContent = "-"
        document.getElementById( 'completed-days' ).textContent = "-"
        document.getElementById( 'completed-remainder' ).textContent = "-"
        // Display a message if the URL doesn't match
      }
    }
  } )

  const getResults = document.getElementById( 'getResults' )
  if ( getResults ) {
    getResults.addEventListener( 'click', () => {
      document.getElementById( 'note' ).textContent = "Calculating..."
      chrome.tabs.query( { active: true, currentWindow: true }, ( tabs ) => {
        if ( tabs.length > 0 ) {
          const tab = tabs[0]
          setTimeout( () => waitForTabLoad( tab.id ), 200 )
        }
      } )
    } )
  }
} )
