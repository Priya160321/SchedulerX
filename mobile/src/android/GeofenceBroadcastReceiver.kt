package com.schedulerx.mobile

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.util.Log
import com.google.android.gms.location.Geofence
import com.google.android.gms.location.GeofencingEvent

class GeofenceBroadcastReceiver : BroadcastReceiver() {
    
    companion object {
        private const val TAG = "GeofenceReceiver"
    }
    
    override fun onReceive(context: Context, intent: Intent) {
        Log.d(TAG, "Geofence event received")
        
        val geofencingEvent = GeofencingEvent.fromIntent(intent)
        
        if (geofencingEvent?.hasError() == true) {
            Log.e(TAG, "Geofencing event error: ${geofencingEvent.errorCode}")
            return
        }
        
        // Get the transition type (enter, exit, dwell)
        val geofenceTransition = geofencingEvent?.geofenceTransition
        
        if (geofenceTransition == Geofence.GEOFENCE_TRANSITION_ENTER ||
            geofenceTransition == Geofence.GEOFENCE_TRANSITION_EXIT) {
            
            // Get the geofences that were triggered
            val triggeringGeofences = geofencingEvent?.triggeringGeofences
            
            if (triggeringGeofences != null) {
                for (geofence in triggeringGeofences) {
                    val geofenceId = geofence.requestId
                    Log.d(TAG, "Geofence triggered: $geofenceId")
                    
                    // Send notification based on transition type
                    val transitionType = when (geofenceTransition) {
                        Geofence.GEOFENCE_TRANSITION_ENTER -> "ENTER"
                        Geofence.GEOFENCE_TRANSITION_EXIT -> "EXIT"
                        else -> "UNKNOWN"
                    }
                    
                    // Show notification
                    sendNotification(context, geofenceId, transitionType)
                }
            }
        } else {
            Log.e(TAG, "Invalid geofence transition type: $geofenceTransition")
        }
    }
    
    private fun sendNotification(context: Context, geofenceId: String, transitionType: String) {
        // Get the notification message for this geofence from the database
        val notificationMessage = getNotificationMessage(context, geofenceId)
        
        // Create and show the notification
        NotificationHelper.showGeofenceNotification(
            context,
            "Geofence Alert",
            notificationMessage ?: "You have $transitionType a location area",
            geofenceId.toIntOrNull() ?: 0
        )
    }
    
    private fun getNotificationMessage(context: Context, geofenceId: String): String? {
        // In a real implementation, this would fetch the message from SQLite database
        // For now, we'll return a default message
        return "Location reminder for area $geofenceId"
    }
}