package com.schedulerx.mobile

import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.util.Log
import com.google.android.gms.location.Geofence
import com.google.android.gms.location.GeofencingClient
import com.google.android.gms.location.GeofencingRequest
import com.google.android.gms.location.LocationServices

class GeofenceHelper(private val context: Context) {
    
    companion object {
        private const val TAG = "GeofenceHelper"
        private const val GEOFENCE_RADIUS_IN_METERS = 100f
    }
    
    private val geofencingClient: GeofencingClient = 
        LocationServices.getGeofencingClient(context)
    
    private val geofencePendingIntent: PendingIntent by lazy {
        val intent = Intent(context, GeofenceBroadcastReceiver::class.java)
        // We use FLAG_UPDATE_CURRENT so that we get the same pending intent back when
        // calling addGeofences() and removeGeofences().
        PendingIntent.getBroadcast(
            context, 
            0, 
            intent, 
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
    }
    
    /**
     * Adds a geofence with the specified parameters
     */
    fun addGeofence(
        geofenceId: String,
        latitude: Double,
        longitude: Double,
        radius: Float = GEOFENCE_RADIUS_IN_METERS
    ) {
        Log.d(TAG, "Adding geofence: $geofenceId")
        
        val geofence = Geofence.Builder()
            .setRequestId(geofenceId)
            .setCircularRegion(latitude, longitude, radius)
            .setExpirationDuration(Geofence.NEVER_EXPIRE)
            .setTransitionTypes(
                Geofence.GEOFENCE_TRANSITION_ENTER or 
                Geofence.GEOFENCE_TRANSITION_EXIT
            )
            .build()
            
        val geofencingRequest = GeofencingRequest.Builder()
            .setInitialTrigger(GeofencingRequest.INITIAL_TRIGGER_ENTER)
            .addGeofence(geofence)
            .build()
            
        try {
            geofencingClient.addGeofences(geofencingRequest, geofencePendingIntent)
                .addOnSuccessListener {
                    Log.d(TAG, "Geofence added successfully: $geofenceId")
                }
                .addOnFailureListener { exception ->
                    Log.e(TAG, "Failed to add geofence: $geofenceId", exception)
                }
        } catch (securityException: SecurityException) {
            Log.e(TAG, "Security exception while adding geofence", securityException)
        }
    }
    
    /**
     * Removes a geofence with the specified ID
     */
    fun removeGeofence(geofenceId: String) {
        Log.d(TAG, "Removing geofence: $geofenceId")
        
        try {
            geofencingClient.removeGeofences(listOf(geofenceId))
                .addOnSuccessListener {
                    Log.d(TAG, "Geofence removed successfully: $geofenceId")
                }
                .addOnFailureListener { exception ->
                    Log.e(TAG, "Failed to remove geofence: $geofenceId", exception)
                }
        } catch (securityException: SecurityException) {
            Log.e(TAG, "Security exception while removing geofence", securityException)
        }
    }
    
    /**
     * Adds multiple geofences from the database
     */
    fun addGeofencesFromDatabase() {
        // In a real implementation, this would fetch active location tasks from SQLite
        // and add them as geofences. For now, we'll just log the action.
        Log.d(TAG, "Adding geofences from database")
    }
}